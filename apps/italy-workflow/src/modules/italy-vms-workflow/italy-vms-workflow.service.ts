import { HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TempMailService } from '../temp-mail/temp-mail.service';
import type { ItalyVmsWorkflowRequestDto } from './dto/italy-vms-workflow-request.dto';
import type { ItalyVmsTempMailOps } from './types/italy-vms-temp-mail-ops.types';
import type { ItalyVmsPatchrightBrowser } from './types/patchright-surface.types';
import type { ItalyVmsWorkflowResult } from './types/italy-vms-workflow-result.types';
import {
  closeItalyVmsBrowser,
  isItalyVmsBrowserFailure,
  launchItalyVmsBrowser,
  runItalyVmsWorkflow,
} from './utils/italy-vms-browser.utils';
import { isItalyVmsOptionMismatch } from '../italy-vms-fill/utils/fill-select-field.utils';

@Injectable()
export class ItalyVmsWorkflowService {
  private readonly logger = new Logger(ItalyVmsWorkflowService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly tempMailService: TempMailService,
  ) {}

  async runWorkflow(
    body: ItalyVmsWorkflowRequestDto,
  ): Promise<ItalyVmsWorkflowResult> {
    const formUrl = this.readFormUrl();
    const headed = this.readHeaded();
    const tempMail = this.toTempMailOps();
    let browser: ItalyVmsPatchrightBrowser | undefined;
    try {
      this.logger.log('phase=browser-launch');
      browser = await launchItalyVmsBrowser(headed);
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      const mailPage = await context.newPage();
      return await runItalyVmsWorkflow(
        page,
        mailPage,
        {
          formUrl,
          visaCenter: body.visaCenter,
          visaType: body.visaType,
          applicantCount: body.applicantCount,
          passport: {
            citizenship: body.passport.citizenship,
            otherCitizenship: body.passport.otherCitizenship,
            surnameRu: body.passport.surnameRu,
            givenNameRu: body.passport.givenNameRu,
            patronymicRu: body.passport.patronymicRu,
            birthDate: {
              day: body.passport.birthDate.day,
              month: body.passport.birthDate.month,
              year: body.passport.birthDate.year,
            },
            gender: body.passport.gender,
            passportNumber: body.passport.passportNumber,
            surnameEn: body.passport.surnameEn,
            givenNameEn: body.passport.givenNameEn,
            issuedOn: {
              day: body.passport.issuedOn.day,
              month: body.passport.issuedOn.month,
              year: body.passport.issuedOn.year,
            },
            validUntil: {
              day: body.passport.validUntil.day,
              month: body.passport.validUntil.month,
              year: body.passport.validUntil.year,
            },
            issuedBy: body.passport.issuedBy,
            childInParentPassport: body.passport.childInParentPassport,
            homeCity: body.passport.homeCity,
            homeAddress: body.passport.homeAddress,
            email: body.passport.email,
            phone: body.passport.phone,
            occupation: body.passport.occupation,
            employerName: body.passport.employerName,
            employerPostal: body.passport.employerPostal,
            employerPhone: body.passport.employerPhone,
            employerEmail: body.passport.employerEmail,
            employerCity: body.passport.employerCity,
            employerAddress: body.passport.employerAddress,
            additionalPurpose: body.passport.additionalPurpose,
          },
          tripData: {
            firstEntryCountry: body.tripData.firstEntryCountry,
            visaEntries: body.tripData.visaEntries,
            tripStart: {
              day: body.tripData.tripStart.day,
              month: body.tripData.tripStart.month,
              year: body.tripData.tripStart.year,
            },
            tripEnd: {
              day: body.tripData.tripEnd.day,
              month: body.tripData.tripEnd.month,
              year: body.tripData.tripEnd.year,
            },
            fingerprintsLastFiveYears: body.tripData.fingerprintsLastFiveYears,
            kinshipDegree: body.tripData.kinshipDegree,
          },
          residence: {
            hostType: body.residence.hostType,
            invitation:
              body.residence.invitation === undefined
                ? undefined
                : {
                    givenName: body.residence.invitation.givenName,
                    surname: body.residence.invitation.surname,
                    birthDate: {
                      day: body.residence.invitation.birthDate.day,
                      month: body.residence.invitation.birthDate.month,
                      year: body.residence.invitation.birthDate.year,
                    },
                    province: body.residence.invitation.province,
                    postalCode: body.residence.invitation.postalCode,
                    city: body.residence.invitation.city,
                    address: body.residence.invitation.address,
                    phone: body.residence.invitation.phone,
                    email: body.residence.invitation.email,
                  },
            hotel:
              body.residence.hotel === undefined
                ? undefined
                : {
                    name: body.residence.hotel.name,
                    postalCode: body.residence.hotel.postalCode,
                    city: body.residence.hotel.city,
                    street: body.residence.hotel.street,
                    building: body.residence.hotel.building,
                    phone: body.residence.hotel.phone,
                  },
          },
          applicantOutcome: {
            paidBy: body.applicantOutcome.paidBy,
            means: body.applicantOutcome.means,
            sponsorMeans: body.applicantOutcome.sponsorMeans,
            otherSponsorName: body.applicantOutcome.otherSponsorName,
          },
        },
        tempMail,
      );
    } catch (error: unknown) {
      const exception = this.toHttpException(error);
      const status = exception.getStatus();
      if (status === 422) {
        this.logger.log(`phase=mismatch status=${status}`);
      } else {
        this.logger.error(`phase=failed status=${status}`);
      }
      throw exception;
    } finally {
      await closeItalyVmsBrowser(browser);
    }
  }

  private toTempMailOps(): ItalyVmsTempMailOps {
    return {
      openPage: (page) => this.tempMailService.openPage(page),
      readAddress: (page) => this.tempMailService.readAddress(page),
      openInboxMessage: (page) => this.tempMailService.openInboxMessage(page),
      readConfirmationCode: (page) =>
        this.tempMailService.readConfirmationCode(page),
      clickBack: (page) => this.tempMailService.clickBack(page),
    };
  }

  private readFormUrl(): string {
    const raw: unknown = this.configService.get('ITALY_VMS_FORM_URL');
    if (typeof raw === 'string' && raw.trim() !== '') {
      return raw.trim();
    }
    throw new HttpException(
      {
        statusCode: 500,
        message: 'ITALY_VMS_FORM_URL is not configured',
      },
      500,
    );
  }

  private readHeaded(): boolean {
    const raw: unknown = this.configService.get('ITALY_VMS_HEADED');
    return raw === true || raw === 'true';
  }

  private toHttpException(error: unknown): HttpException {
    if (error instanceof HttpException) {
      return error;
    }
    if (isItalyVmsOptionMismatch(error)) {
      return new HttpException(
        {
          statusCode: 422,
          message: error.message,
          field: error.field,
          availableOptions: error.availableOptions,
        },
        422,
      );
    }
    if (isItalyVmsBrowserFailure(error)) {
      return new HttpException(
        {
          statusCode: 500,
          message: error.message,
        },
        500,
      );
    }
    const message =
      error instanceof Error ? error.message : 'Italy VMS workflow failed';
    return new HttpException(
      {
        statusCode: 500,
        message,
      },
      500,
    );
  }
}
