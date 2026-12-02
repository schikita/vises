import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ITALY_WORKFLOW_ROUTING_KEYS,
  type MessageEnvelope,
} from '@vises/contracts';
import amqp from 'amqplib';
import type { ItalyVmsEnv } from '../config/italy-vms-env.types';
import { ItalyVmsWorkflowService } from '../italy-vms-workflow/italy-vms-workflow.service';
import type { ItalyVmsWorkflowRequestDto } from '../italy-vms-workflow/dto/italy-vms-workflow-request.dto';
import {
  WORKFLOW_BUS_EXCHANGE,
  WORKFLOW_BUS_EXCHANGE_TYPE,
  WORKFLOW_BUS_QUEUE_ABORT,
  WORKFLOW_BUS_QUEUE_RUN,
} from './constants';
import {
  isItalyWorkflowAbortPayload,
  isItalyWorkflowRunPayload,
  isMessageEnvelope,
} from './utils';

type AmqpConnection = Awaited<ReturnType<typeof amqp.connect>>;
type AmqpChannel = Awaited<ReturnType<AmqpConnection['createChannel']>>;
type AmqpConsumeMessage = Parameters<
  Parameters<AmqpChannel['consume']>[1]
>[0];

/**
 * Italy workflow RabbitMQ consumer — run entrypoint + abort ack/log.
 * Prefetch 1; Italy queues only (not spain workflow-worker.*).
 */
@Injectable()
export class WorkflowBusConsumerService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(WorkflowBusConsumerService.name);
  private connection: AmqpConnection | null = null;
  private channel: AmqpChannel | null = null;

  constructor(
    private readonly config: ConfigService<ItalyVmsEnv, true>,
    private readonly italyVmsWorkflowService: ItalyVmsWorkflowService,
  ) {}

  async onModuleInit(): Promise<void> {
    const url = (this.config.get('RABBITMQ_URL', { infer: true }) ?? '').trim();
    if (!url) {
      throw new Error(
        'RABBITMQ_URL is required for multi-app workflow bus (fail-closed)',
      );
    }

    const connection = await amqp.connect(url);
    const channel = await connection.createChannel();
    this.connection = connection;
    this.channel = channel;
    await channel.prefetch(1);
    await channel.assertExchange(
      WORKFLOW_BUS_EXCHANGE,
      WORKFLOW_BUS_EXCHANGE_TYPE,
      { durable: true },
    );
    await channel.assertQueue(WORKFLOW_BUS_QUEUE_RUN, { durable: true });
    await channel.assertQueue(WORKFLOW_BUS_QUEUE_ABORT, { durable: true });
    await channel.bindQueue(
      WORKFLOW_BUS_QUEUE_RUN,
      WORKFLOW_BUS_EXCHANGE,
      ITALY_WORKFLOW_ROUTING_KEYS.CREATED,
    );
    await channel.bindQueue(
      WORKFLOW_BUS_QUEUE_RUN,
      WORKFLOW_BUS_EXCHANGE,
      ITALY_WORKFLOW_ROUTING_KEYS.SCHEDULE,
    );
    await channel.bindQueue(
      WORKFLOW_BUS_QUEUE_RUN,
      WORKFLOW_BUS_EXCHANGE,
      ITALY_WORKFLOW_ROUTING_KEYS.RESUME,
    );
    await channel.bindQueue(
      WORKFLOW_BUS_QUEUE_RUN,
      WORKFLOW_BUS_EXCHANGE,
      ITALY_WORKFLOW_ROUTING_KEYS.RETRY,
    );
    await channel.bindQueue(
      WORKFLOW_BUS_QUEUE_ABORT,
      WORKFLOW_BUS_EXCHANGE,
      ITALY_WORKFLOW_ROUTING_KEYS.ABORT,
    );

    await channel.consume(WORKFLOW_BUS_QUEUE_RUN, (msg) => {
      void this.handleRunMessage(msg);
    });
    await channel.consume(WORKFLOW_BUS_QUEUE_ABORT, (msg) => {
      void this.handleAbortMessage(msg);
    });

    this.logger.log(
      `workflow_bus_consumer_ready queues=${WORKFLOW_BUS_QUEUE_RUN},${WORKFLOW_BUS_QUEUE_ABORT}`,
    );
  }

  async onModuleDestroy(): Promise<void> {
    try {
      await this.channel?.close();
    } catch {
      /* ignore */
    }
    try {
      await this.connection?.close();
    } catch {
      /* ignore */
    }
    this.channel = null;
    this.connection = null;
  }

  private async handleRunMessage(msg: AmqpConsumeMessage): Promise<void> {
    if (!msg || !this.channel) {
      return;
    }
    try {
      const envelope = this.parseEnvelope(msg);
      const routingKey = msg.fields.routingKey;
      if (!isItalyWorkflowRunPayload(envelope.payload)) {
        throw new Error('rejected invalid Italy workflow run payload');
      }

      this.logger.log(
        `workflow_bus_consumed routingKey=${routingKey} correlationId=${envelope.correlationId}`,
      );

      const body = envelope.payload as ItalyVmsWorkflowRequestDto;
      await this.italyVmsWorkflowService.runWorkflow(body);
      this.channel.ack(msg);
    } catch (err) {
      this.logger.error(
        `workflow_bus_consume_failed queue=${WORKFLOW_BUS_QUEUE_RUN} detail=${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      this.channel.nack(msg, false, false);
    }
  }

  private async handleAbortMessage(msg: AmqpConsumeMessage): Promise<void> {
    if (!msg || !this.channel) {
      return;
    }
    try {
      const envelope = this.parseEnvelope(msg);
      if (!isItalyWorkflowAbortPayload(envelope.payload)) {
        throw new Error('rejected invalid Italy workflow abort payload');
      }
      this.logger.log(
        `workflow_bus_abort_acked correlationId=${envelope.correlationId} reason=${envelope.payload.reason}`,
      );
      this.channel.ack(msg);
    } catch (err) {
      this.logger.error(
        `workflow_bus_consume_failed queue=${WORKFLOW_BUS_QUEUE_ABORT} detail=${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      this.channel.nack(msg, false, false);
    }
  }

  private parseEnvelope(msg: NonNullable<AmqpConsumeMessage>): MessageEnvelope {
    const raw = JSON.parse(msg.content.toString('utf8')) as unknown;
    if (!isMessageEnvelope(raw)) {
      throw new Error('rejected bare or invalid message envelope');
    }
    return raw;
  }
}
