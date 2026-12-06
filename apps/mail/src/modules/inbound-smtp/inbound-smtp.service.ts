import {
	Injectable,
	Logger,
	OnModuleDestroy,
	OnModuleInit,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { simpleParser } from 'mailparser'
import {
	SMTPServer,
	SMTPServerOptions,
	type SMTPServerSession,
} from 'smtp-server'
import type { AppEnv } from '../config'
import { MailboxesService } from '../mailboxes/mailboxes.service'
import { MessagesService } from '../messages/messages.service'
import { MAIL_SKIP_SMTP_LISTEN_ENV } from './constants'
import type { AcceptedSmtpRecipient } from './inbound-smtp.types'
import {
	collectSmtpDataStream,
	createSmtpTemporaryFailureError,
	createSmtpUserUnknownError,
	extractFirstAddress,
	mapParsedAttachments,
	normalizeSmtpAddress,
	resolveParsedDate,
	resolveParsedHtmlBody,
	resolveParsedRfcMessageId,
	resolveParsedSubject,
	resolveParsedTextBody,
} from './utils'
import * as fs from 'fs'

/**
 * Nest lifecycle provider: binds a private SMTP listener and stores matching
 * inbound mail via MessagesService (no open relay — RCPT must match a mailbox).
 */
@Injectable()
export class InboundSmtpService implements OnModuleInit, OnModuleDestroy {
	private readonly logger = new Logger(InboundSmtpService.name)
	private server: SMTPServer | null = null

	constructor(
		private readonly config: ConfigService<AppEnv, true>,
		private readonly mailboxesService: MailboxesService,
		private readonly messagesService: MessagesService
	) {}

	async onModuleInit(): Promise<void> {
		if (process.env[MAIL_SKIP_SMTP_LISTEN_ENV] === '1') {
			this.logger.log(`SMTP inbound skipped (${MAIL_SKIP_SMTP_LISTEN_ENV}=1)`)
			return
		}

		const host = this.config.get('MAIL_SMTP_LISTEN_HOST', { infer: true })
		const port = Number(
			this.config.get('MAIL_SMTP_LISTEN_PORT', { infer: true })
		)

		const certPath = '/etc/letsencrypt/live/fast-vises.online/fullchain.pem'
		const keyPath = '/etc/letsencrypt/live/fast-vises.online/privkey.pem'

		let tlsOptions: { key: Buffer; cert: Buffer } | undefined = undefined

		try {
			if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
				tlsOptions = {
					key: fs.readFileSync(keyPath),
					cert: fs.readFileSync(certPath),
				}
				this.logger.log(
					'TLS certificates loaded successfully. STARTTLS is enabled.'
				)
			} else {
				this.logger.warn(
					'TLS certificates not found at expected paths. STARTTLS is DISABLED. SMTP will run in plaintext.'
				)
			}
		} catch (error: unknown) {
			this.logger.warn(
				`Failed to read TLS certificates: ${
					error instanceof Error ? error.message : 'unknown error'
				}. STARTTLS is DISABLED.`
			)
		}

		const serverOptions: SMTPServerOptions = {
			disabledCommands: ['AUTH'],
			logger: false,
			disableReverseLookup: true,
			secure: false,
			onMailFrom: (_address, _session, callback) => {
				callback()
			},
			onRcptTo: (address, _session, callback) => {
				void this.handleRcptTo(address.address)
					.then(() => {
						callback()
					})
					.catch((error: unknown) => {
						callback(
							error instanceof Error ? error : createSmtpUserUnknownError()
						)
					})
			},
			onData: (stream, session, callback) => {
				void this.handleData(stream, session)
					.then(() => {
						callback()
					})
					.catch((error: unknown) => {
						if (error instanceof Error && 'responseCode' in error) {
							callback(error)
							return
						}
						this.logger.error(
							`SMTP DATA failed session=${session.id}: ${
								error instanceof Error ? error.message : 'unknown error'
							}`
						)
						callback(
							createSmtpTemporaryFailureError(
								'Temporary failure storing message'
							)
						)
					})
			},
		}

		if (tlsOptions) {
			serverOptions.key = tlsOptions.key
			serverOptions.cert = tlsOptions.cert
		}

		const server = new SMTPServer(serverOptions)

		server.on('error', (error: Error) => {
			this.logger.error(`SMTP server error: ${error.message}`)
		})

		this.server = server

		await new Promise<void>((resolve, reject) => {
			const onListenError = (error: Error): void => {
				reject(error)
			}
			server.once('error', onListenError)
			server.listen(port, host, () => {
				server.removeListener('error', onListenError)
				this.logger.log(`SMTP inbound listening on ${host}:${port}`)
				resolve()
			})
		})
	}

	async onModuleDestroy(): Promise<void> {
		const server = this.server
		this.server = null
		if (!server) {
			return
		}

		await new Promise<void>(resolve => {
			server.close(() => {
				this.logger.log('SMTP inbound listener stopped')
				resolve()
			})
		})
	}

	private async handleRcptTo(rawAddress: string): Promise<void> {
		const address = normalizeSmtpAddress(rawAddress)
		const mailbox = await this.mailboxesService.findActiveByAddress(address)
		if (!mailbox) {
			this.logger.log(`SMTP RCPT rejected address=${address}`)
			throw createSmtpUserUnknownError()
		}
	}

	private async handleData(
		stream: NodeJS.ReadableStream & {
			byteLength: number
			sizeExceeded: boolean
		},
		session: SMTPServerSession
	): Promise<void> {
		const raw = await collectSmtpDataStream(stream)
		const parsed = await simpleParser(raw)

		const recipients = await this.resolveAcceptedRecipients(session)
		if (recipients.length === 0) {
			this.logger.warn(
				`SMTP DATA with no accepted recipients session=${session.id} bytes=${raw.byteLength}`
			)
			throw createSmtpUserUnknownError()
		}

		const fromAddress = extractFirstAddress(parsed.from) || 'unknown@localhost'
		const subject = resolveParsedSubject(parsed.subject)
		const rfcMessageId = resolveParsedRfcMessageId(parsed.messageId)
		const date = resolveParsedDate(parsed.date)
		const textBody = resolveParsedTextBody(parsed.text)
		const htmlBody = resolveParsedHtmlBody(parsed.html)
		const attachments = mapParsedAttachments(parsed.attachments)

		for (const recipient of recipients) {
			const stored = await this.messagesService.storeInboundMessage({
				mailboxId: recipient.mailboxId,
				fromAddress,
				toAddress: recipient.address,
				subject,
				rfcMessageId,
				date,
				textBody,
				htmlBody,
				attachments,
			})

			this.logger.log(
				`SMTP inbound stored messageId=${stored.messageId} mailboxId=${stored.mailboxId} attachments=${stored.attachmentCount} session=${session.id}`
			)
		}
	}

	private async resolveAcceptedRecipients(
		session: SMTPServerSession
	): Promise<AcceptedSmtpRecipient[]> {
		const accepted: AcceptedSmtpRecipient[] = []

		for (const rcpt of session.envelope.rcptTo) {
			const address = normalizeSmtpAddress(rcpt.address)
			const mailbox = await this.mailboxesService.findActiveByAddress(address)
			if (!mailbox) {
				continue
			}
			accepted.push({
				address: mailbox.address,
				mailboxId: mailbox.id,
			})
		}

		return accepted
	}
}
