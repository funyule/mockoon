import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup
} from '@angular/forms';
import {
  Environment,
  Environments,
  ReorderAction,
  ReorderableContainers
} from '@mockoon/commons';
import { NgbCollapse, NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject, Observable, combineLatest, merge, of } from 'rxjs';
import {
  auditTime,
  delay,
  distinctUntilChanged,
  distinctUntilKeyChanged,
  filter,
  map,
  startWith,
  switchMap,
  tap
} from 'rxjs/operators';
import { TimedBoolean } from 'src/renderer/app/classes/timed-boolean';
import {
  DropdownMenuComponent,
  DropdownMenuElement,
  DropdownMenuItem,
  DropdownMenuSeparator
} from 'src/renderer/app/components/dropdown-menu/dropdown-menu.component';
import { EditableElementComponent } from 'src/renderer/app/components/editable-element/editable-element.component';
import { SvgComponent } from 'src/renderer/app/components/svg/svg.component';
import { DraggableDirective } from 'src/renderer/app/directives/draggable.directive';
import { DropzoneDirective } from 'src/renderer/app/directives/dropzone.directive';
import { ResizeColumnDirective } from 'src/renderer/app/directives/resize-column.directive';
import { ScrollWhenActiveDirective } from 'src/renderer/app/directives/scroll-to-active.directive';
import { buildApiUrl } from 'src/renderer/app/libs/utils.lib';
import { EnvironmentsStatuses } from 'src/renderer/app/models/store.model';
import { EnvironmentsService } from 'src/renderer/app/services/environments.service';
import { EventsService } from 'src/renderer/app/services/events.service';
import { SettingsService } from 'src/renderer/app/services/settings.service';
import { UIService } from 'src/renderer/app/services/ui.service';
import { Store } from 'src/renderer/app/stores/store';
import { Config } from 'src/renderer/config';
import {
  EnvironmentsCategories,
  RecentLocalEnvironment,
  Settings
} from 'src/shared/models/settings.model';

type dropdownMenuPayload = { environmentUuid: string };

@Component({
  selector: 'app-environments-menu',
  templateUrl: './environments-menu.component.html',
  styleUrls: ['./environments-menu.component.scss'],
  imports: [
    DraggableDirective,
    DropzoneDirective,
    SvgComponent,
    NgbTooltip,
    DropdownMenuComponent,
    NgbCollapse,
    NgTemplateOutlet,
    ResizeColumnDirective,
    ScrollWhenActiveDirective,
    FormsModule,
    ReactiveFormsModule,
    EditableElementComponent,
    AsyncPipe
  ]
})
export class EnvironmentsMenuComponent {
  private formBuilder = inject(UntypedFormBuilder);
  private environmentsService = inject(EnvironmentsService);
  private store = inject(Store);
  private eventsService = inject(EventsService);
  private settingsService = inject(SettingsService);
  private uiService = inject(UIService);

  public activeEnvironment$: Observable<Environment>;
  public environments$: Observable<Environments>;
  public instanceUrls$: Observable<
    Record<string, { webUrl: string; localUrl: string }>
  >;
  public environmentsStatus$: Observable<EnvironmentsStatuses>;
  public settings$: Observable<Settings>;
  public menuSize = Config.defaultMainMenuSize;
  public editingName = false;
  public activeEnvironmentForm: UntypedFormGroup;
  private manualDragEnabled$ = new BehaviorSubject(true);
  public dragEnabled$ = combineLatest([
    this.store.selectIsActiveEnvironmentEditable(),
    this.manualDragEnabled$
  ]).pipe(
    map(([isEditable, manualDragEnabled]) => isEditable && manualDragEnabled)
  );
  public logsRecording$ = this.eventsService.logsRecording$;
  public categories$: Observable<typeof this.categories>;
  public clearRecentLocalEnvironmentsConfirm$ = new TimedBoolean();
  public isWeb = Config.isWeb;
  public window = window;
  public buildApiUrl = buildApiUrl;
  public alertLabels = {
    VERSION_TOO_OLD_WARNING:
      'We will soon not support your Mockoon version anymore. Please update.'
  };
  public commonDropdownMenuItems: DropdownMenuItem[] = [
    {
      label: 'Duplicate',
      icon: 'content_copy',
      twoSteps: false,
      action: ({ environmentUuid }: dropdownMenuPayload) => {
        this.environmentsService
          .duplicateEnvironment(environmentUuid)
          .subscribe();
      }
    }
  ];
  public copyConfigurationDropdownMenuItems: DropdownMenuItem = {
    label: "Copy configuration to clipboard (Mockoon's JSON format)",
    icon: 'assignment',
    twoSteps: false,
    action: ({ environmentUuid }: dropdownMenuPayload) => {
      this.environmentsService.copyEnvironmentToClipboard(environmentUuid);
    }
  };

  public localEnvironmentDropdownMenuItems: (
    DropdownMenuItem | DropdownMenuSeparator
  )[] = [
    ...this.commonDropdownMenuItems,
    this.copyConfigurationDropdownMenuItems,
    {
      label: 'Reimport from OpenAPI/Swagger',
      icon: 'description',
      twoSteps: false,
      action: ({ environmentUuid }: dropdownMenuPayload) => {
        this.uiService.openModal('openApiImport', {
          cloud: false,
          mode: 'reimport',
          environmentUuid
        });
      }
    },
    { separator: true },
    {
      label: 'Show data file in explorer/finder',
      icon: 'folder',
      twoSteps: false,
      action: ({ environmentUuid }: dropdownMenuPayload) => {
        this.environmentsService.showEnvironmentFileInFolder(environmentUuid);
      }
    },
    {
      label: 'Move data file to folder',
      icon: 'folder_move',
      twoSteps: false,
      action: ({ environmentUuid }: dropdownMenuPayload) => {
        this.environmentsService
          .moveEnvironmentFileToFolder(environmentUuid)
          .subscribe();
      }
    },
    {
      label: 'Close environment',
      icon: 'close',
      twoSteps: false,
      action: ({ environmentUuid }: dropdownMenuPayload) => {
        this.environmentsService.closeEnvironment(environmentUuid).subscribe();
      }
    }
  ];
  public localDropdownMenuItems$: Observable<DropdownMenuElement[]>;
  private localDropdownMenuStaticItems: DropdownMenuElement[] = [
    {
      label: 'New local environment',
      icon: 'note_add',
      twoSteps: false,
      action: () => {
        this.environmentsService
          .addEnvironment({ setActive: true })
          .subscribe();
      }
    },
    {
      label: 'Open local environment',
      icon: 'folder_open',
      twoSteps: false,
      action: () => {
        this.environmentsService.openEnvironment().subscribe();
      }
    },
    {
      label: 'New local environment from OpenAPI/Swagger',
      icon: 'description',
      twoSteps: false,
      action: () => {
        this.uiService.openModal('openApiImport', {
          mode: 'import',
          cloud: false
        });
      }
    },
    {
      separator: true
    }
  ];
  private categories: {
    id: EnvironmentsCategories;
    label: string;
    collapsed: boolean;
  }[];

  constructor() {
    this.settings$ = this.store
      .select('settings')
      .pipe(filter(Boolean), distinctUntilChanged());
    this.localDropdownMenuItems$ = this.settings$.pipe(
      map((settings) => settings.recentLocalEnvironments),
      map((recentLocalEnvironments) => {
        const recentLocalEnvironmentsMenuItems =
          recentLocalEnvironments.map<DropdownMenuElement>(
            (recentLocalEnvironment: RecentLocalEnvironment) => ({
              label: recentLocalEnvironment.name,
              subLabel: recentLocalEnvironment.path,
              icon: null,
              twoSteps: false,
              action: () => {
                this.environmentsService
                  .openEnvironment(recentLocalEnvironment.path)
                  .subscribe();
              }
            })
          );

        return [
          ...this.localDropdownMenuStaticItems,
          ...recentLocalEnvironmentsMenuItems,
          ...(recentLocalEnvironmentsMenuItems.length > 0
            ? []
            : [
                {
                  label: 'No recent local environments',
                  icon: null,
                  twoSteps: false,
                  disabled$: () => of(true)
                }
              ]),
          {
            separator: true
          },
          {
            label: 'Clear recently opened',
            icon: 'delete',
            twoSteps: true,
            confirmIcon: 'delete',
            confirmLabel: 'Confirm',
            action: () => {
              this.settingsService.updateSettings({
                recentLocalEnvironments: []
              });
            }
          }
        ];
      })
    );
    this.activeEnvironment$ = this.store
      .selectActiveEnvironment()
      .pipe(filter((environment) => !!environment));
    this.environments$ = combineLatest([
      this.store.select('environments'),
      this.settings$
    ]).pipe(
      map(([environments, settings]) =>
        environments.filter((environment) =>
          settings.environments.find(
            (settingEnvironment) =>
              settingEnvironment.uuid === environment.uuid &&
              !settingEnvironment.cloud
          )
        )
      )
    );
    this.environmentsStatus$ = this.store.select('environmentsStatus');
    this.categories$ = this.settings$.pipe(
      map((settings) => {
        const sortedCategories = this.categories.sort(
          (itemA, itemB) =>
            settings.environmentsCategoriesOrder.indexOf(itemA.id) -
            settings.environmentsCategoriesOrder.indexOf(itemB.id)
        );

        return sortedCategories.map((category) => ({
          ...category,
          collapsed: settings.environmentsCategoriesCollapsed[category.id]
        }));
      })
    );
    this.categories = [
      {
        id: 'local',
        label: 'Local',
        collapsed: false
      }
    ];

    this.instanceUrls$ = this.store.select('environments').pipe(
      map((environments) => {
        return environments.reduce((instanceUrls, environment) => {
          instanceUrls[environment.uuid] = buildApiUrl({
            environment
          });

          return instanceUrls;
        }, {});
      })
    );

    this.activeEnvironmentForm = this.formBuilder.group({
      name: new UntypedFormControl('')
    });

    // send new activeEnvironmentForm values to the store, one by one
    merge(
      ...Object.keys(this.activeEnvironmentForm.controls).map((controlName) =>
        this.activeEnvironmentForm.get(controlName).valueChanges.pipe(
          map((newValue) => ({
            [controlName]: newValue
          }))
        )
      )
    )
      .pipe(
        tap((newProperty) => {
          this.environmentsService.updateActiveEnvironment(newProperty, true);
        }),
        takeUntilDestroyed()
      )
      .subscribe();

    // subscribe to active environment changes to reset the form
    this.activeEnvironment$
      .pipe(
        filter((environment) => !!environment),
        distinctUntilKeyChanged('uuid'),
        tap((activeEnvironment) => {
          this.activeEnvironmentForm.setValue(
            {
              name: activeEnvironment.name
            },
            { emitEvent: false }
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe();
    this.store
      .selectIsActiveEnvironmentEditable()
      .pipe(
        tap((isEditable) => {
          if (isEditable) {
            this.activeEnvironmentForm.enable({ emitEvent: false });
          } else {
            this.activeEnvironmentForm.disable({ emitEvent: false });
          }
        }),
        takeUntilDestroyed()
      )
      .subscribe();
  }

  public enableDrag(enable: boolean) {
    this.manualDragEnabled$.next(enable);
  }

  /**
   * Callback called when reordering environments
   *
   * @param reorderAction
   */
  public reorganizeEnvironments(reorderAction: ReorderAction) {
    this.environmentsService.reorderItems(
      reorderAction as ReorderAction<string>,
      ReorderableContainers.ENVIRONMENTS
    );
  }

  /**
   * Callback called when reordering environments categories
   *
   * @param reorderAction
   */
  public reorganizeEnvironmentsCategories(reorderAction: ReorderAction) {
    this.settingsService.reorganizeEnvironmentsCategories(
      reorderAction as ReorderAction<string>
    );
  }

  /**
   * Mark a category as collapsed and update the settings
   *
   * @param categoryId
   * @param collapsed
   */
  public collapseCategory(
    categoryId: EnvironmentsCategories,
    collapsed: boolean
  ) {
    this.settingsService.updateSettings({
      environmentsCategoriesCollapsed: {
        ...this.store.get('settings').environmentsCategoriesCollapsed,
        [categoryId]: !collapsed
      }
    });
  }

  /**
   * Select the active environment
   */
  public selectEnvironment(environmentUUID: string) {
    this.environmentsService.setActiveEnvironment(environmentUUID);
  }

  public copyUrlToClipboard(environment: Environment, event: MouseEvent) {
    event.stopPropagation();

    const urls = buildApiUrl({
      environment,
      includeProtocol: true,
      includePrefix: true
    });

    navigator.clipboard.writeText(urls.localUrl);
  }
}
