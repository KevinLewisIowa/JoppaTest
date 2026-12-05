import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { ClientService } from './app/services/client.service';
import { CountryStateCityService } from './app/services/countrystatecity.service';
import { MainService } from './app/services/main.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';
import { of } from 'rxjs';
// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting(), {
    teardown: { destroyAfterEach: false }
}
);

beforeEach(() => {
  window.localStorage.clear();
  getTestBed().configureTestingModule({
    imports: [
      FontAwesomeModule,
      FormsModule,
      HttpClientTestingModule,
      MatButtonModule,
      MatDatepickerModule,
      MatDialogModule,
      MatFormFieldModule,
      MatInputModule,
      MatNativeDateModule,
      MatPaginatorModule,
      MatSortModule,
      MatTableModule,
      NgbModule,
      NoopAnimationsModule,
      ReactiveFormsModule,
      RouterTestingModule
    ],
    providers: [
      ClientService,
      CountryStateCityService,
      MainService,
      { provide: ActivatedRoute, useValue: { snapshot: { params: { id: 1 } }, params: of({ id: 1 }) } },
      { provide: MatDialogRef, useValue: { close: () => undefined } },
      { provide: NgbActiveModal, useValue: { close: () => undefined, dismiss: () => undefined } }
    ]
  });
});
