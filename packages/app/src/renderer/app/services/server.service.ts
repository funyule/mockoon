import { inject, NgZone, Service } from '@angular/core';
import {
  Environment,
  ProcessedDatabucketWithoutValue,
  ServerEvents,
  Transaction
} from '@mockoon/commons';
import { EMPTY, from } from 'rxjs';
import { EnvironmentLogOrigin } from 'src/renderer/app/models/environment-logs.model';
import { MessageParams } from 'src/renderer/app/models/messages.model';
import { EventsService } from 'src/renderer/app/services/events.service';
import { LoggerService } from 'src/renderer/app/services/logger-service';
import { MainApiService } from 'src/renderer/app/services/main-api.service';
import {
  updateEnvironmentStatusAction,
  updateProcessedDatabucketsAction
} from 'src/renderer/app/stores/actions';
import { Store } from 'src/renderer/app/stores/store';

@Service()
export class ServerService {
  private store = inject(Store);
  private zone = inject(NgZone);
  private eventsService = inject(EventsService);
  private mainApiService = inject(MainApiService);
  private loggerService = inject(LoggerService);

  /**
   * Listen to events coming from the local environment server
   */
  public init() {
    this.mainApiService.receive(
      'APP_SERVER_EVENT',
      (environmentUuid, eventName, data) => {
        this.processEvent(environmentUuid, eventName, data, 'local');
      }
    );
  }

  /**
   * Start an environment/server
   *
   * @param environment
   */
  public async start(environment: Environment, environmentPath: string) {
    this.mainApiService.invoke(
      'APP_START_SERVER',
      environment,
      environmentPath
    );
  }

  /**
   * Completely stop an environment/server
   *
   * @param environmentUuid
   */
  public stop(environmentUuid: string) {
    this.mainApiService.invoke('APP_STOP_SERVER', environmentUuid);
  }

  /**
   * Get the processed value of a databucket from the local server
   * or from the remote admin API
   *
   * @param activeEnvironmentUuid
   * @param databucketUuid
   */
  public getProcessedDatabucketValue(
    activeEnvironmentUuid: string,
    databucketUuid: string
  ) {
    return from(
      this.mainApiService.invoke(
        'APP_SERVER_GET_PROCESSED_DATABUCKET_VALUE',
        activeEnvironmentUuid,
        databucketUuid
      )
    );
  }

  private processEvent(
    environmentUuid: string,
    eventName: string,
    data: any,
    origin: EnvironmentLogOrigin
  ) {
    const environment = this.store.getEnvironmentByUUID(environmentUuid);

    if (!environment) {
      return;
    }

    const loggerMessageParams: MessageParams = {
      port: environment.port,
      uuid: environment.uuid,
      hostname: environment.hostname,
      proxyHost: environment.proxyHost
    };

    switch (eventName) {
      case 'started':
        this.zone.run(() => {
          this.store.update(
            updateEnvironmentStatusAction(
              {
                running: true,
                needRestart: false,
                adminApiAuthToken: data?.adminApiAuthToken || null
              },
              environment.uuid
            )
          );
        });
        break;

      case 'stopped':
        this.zone.run(() => {
          this.store.update(
            updateEnvironmentStatusAction(
              {
                running: false,
                needRestart: false,
                adminApiAuthToken: null
              },
              environment.uuid
            )
          );

          this.store.update(
            updateProcessedDatabucketsAction(environmentUuid, null)
          );
        });
        break;

      case 'ws-new-connection':
        if (data.inflightRequest) {
          this.zone.run(() => {
            this.eventsService.serverTransaction$.next({
              environmentUUID: environmentUuid,
              inflightRequest: data.inflightRequest,
              origin
            });
          });
        }
        break;

      case 'transaction-complete':
      case 'callback-transaction-complete':
        if (data.transaction) {
          this.zone.run(() => {
            this.eventsService.serverTransaction$.next({
              environmentUUID: environmentUuid,
              transaction: data.transaction,
              origin
            });
          });
        }
        break;

      case 'data-bucket-processed':
        if (data.dataBuckets) {
          this.zone.run(() => {
            this.store.update(
              updateProcessedDatabucketsAction(
                environmentUuid,
                data.dataBuckets
              )
            );
          });
        }
        break;

      case 'error':
        this.loggerService.logMessage('error', data.errorCode, {
          error: data.originalError,
          ...loggerMessageParams
        });
        break;
      default:
        break;
    }
  }
}
