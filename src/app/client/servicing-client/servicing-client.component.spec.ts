import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';

import { ServicingClientComponent } from './servicing-client.component';
import { Client } from 'app/models/client';
import { Note } from 'app/models/note';
import { ClientService } from 'app/services/client.service';
import { MainService } from 'app/services/main.service';
import { of, Subject } from 'rxjs';

describe('ServicingClientComponent', () => {
  let component: ServicingClientComponent;
  let fixture: ComponentFixture<ServicingClientComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ServicingClientComponent ],
      providers: [
        { provide: ClientService, useValue: {} },
        { provide: MainService, useValue: {} },
        { provide: NgbModal, useValue: {} },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        { provide: MatDialog, useValue: {} }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServicingClientComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps resource center alerts admin-only and warning-like', () => {
    const resourceCenterAlert = new Note();
    resourceCenterAlert.source = 'RESOURCE CENTER ALERT';
    const resourceCenterNote = new Note();
    resourceCenterNote.source = 'Resource Center';

    component.isAdmin = false;
    component.heatRoute = false;
    expect((component as any).shouldDisplayNote(resourceCenterAlert)).toBeFalse();
    expect((component as any).shouldDisplayNote(resourceCenterNote)).toBeFalse();

    component.isAdmin = true;
    expect((component as any).shouldDisplayNote(resourceCenterAlert)).toBeTrue();
    expect((component as any).shouldDisplayNote(resourceCenterNote)).toBeTrue();
  });

  it('shows volunteers only notes from their own team', () => {
    component.isAdmin = false;

    [
      { source: 'Outreach', heatRoute: false, isAftercare: false },
      { source: 'Heat', heatRoute: true, isAftercare: false },
      { source: 'Aftercare', heatRoute: false, isAftercare: true }
    ].forEach(({ source, heatRoute, isAftercare }) => {
      component.heatRoute = heatRoute;
      component.isAftercare = isAftercare;
      ['Outreach', 'Heat', 'Aftercare', 'Resource Center', 'RESOURCE CENTER ALERT'].forEach(noteSource => {
        const note = new Note();
        note.source = noteSource;
        expect((component as any).shouldDisplayNote(note)).toBe(noteSource === source);
      });
    });
  });

  it('loads client notes across route instances for volunteers', () => {
    const clientService: any = (component as any).service;
    clientService.getClientById = jasmine.createSpy().and.returnValue(of({ current_camp_id: null }));
    clientService.getClientNotesForClient = jasmine.createSpy().and.returnValue(of([]));
    clientService.getClientNotesForRoute = jasmine.createSpy().and.returnValue(of([]));
    spyOn(component, 'goToTop');

    const storageKeys = ['routeInstance', 'heatRoute', 'isAdmin', 'isAftercare', 'locationCampId',
      'selectedClient', 'RouteAttendance'];
    const previousValues = storageKeys.map(key => localStorage.getItem(key));
    localStorage.setItem('routeInstance', '456');
    localStorage.setItem('heatRoute', 'false');
    localStorage.setItem('isAdmin', 'false');
    localStorage.setItem('isAftercare', 'false');
    localStorage.setItem('locationCampId', 'null');
    localStorage.setItem('selectedClient', '123');
    localStorage.setItem('RouteAttendance', '[]');

    try {
      component.ngOnInit();

      expect(clientService.getClientNotesForClient).toHaveBeenCalledWith(123);
      expect(clientService.getClientNotesForRoute).not.toHaveBeenCalled();
    } finally {
      storageKeys.forEach((key, index) => {
        if (previousValues[index] === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, previousValues[index]);
        }
      });
    }
  });

  it('allows Outreach to view heating equipment without edit access', () => {
    component.isAdmin = false;
    component.heatRoute = false;
    component.isAftercare = false;

    expect(component.canViewHeatingEquipment).toBeTrue();
    expect(component.canEditHeatingEquipment).toBeFalse();
  });

  it('does not expose heating equipment to Aftercare volunteers', () => {
    component.isAdmin = false;
    component.heatRoute = false;
    component.isAftercare = true;

    expect(component.canViewHeatingEquipment).toBeFalse();
  });

  it('loads household members when heating equipment opens', () => {
    const householdLead = new Client();
    householdLead.id = 5;
    householdLead.household_id = 5;
    householdLead.first_name = 'Jordan';
    householdLead.last_name = 'Smith';
    const client = new Client();
    client.id = 6;
    client.household_id = 5;

    component.client = client;
    component.clientId = client.id;
    component.heatRoute = true;

    const clientService: any = (component as any).service;
    const mainService: any = (component as any).mainService;
    clientService.getClientHousehold = jasmine.createSpy().and.returnValue(of([householdLead, client]));
    clientService.getHeatersForClient = jasmine.createSpy().and.returnValue(of([]));
    clientService.getHeatEquipmentNotReturned = jasmine.createSpy().and.returnValue(of([]));
    mainService.getHeaterStatuses = jasmine.createSpy().and.returnValue(of([]));

    const toggle = new Event('toggle');
    Object.defineProperty(toggle, 'target', { value: { open: true } });
    component.onHeatingToggle(toggle);

    expect(clientService.getClientHousehold).toHaveBeenCalledWith(householdLead.id);
    expect(component.householdClients).toEqual([householdLead, client]);
    expect(component.householdLead).toBe(householdLead);
  });

  it('prevents repeated heater, tank, and hose submissions while requests are pending', () => {
    const tankRequest = new Subject<any>();
    const hoseRequest = new Subject<any>();
    const heaterRequest = new Subject<any>();
    const clientService = (component as any).service;
    const mainService = (component as any).mainService;

    clientService.loanTank = jasmine.createSpy().and.returnValue(tankRequest);
    clientService.getClientLoanedTanks = jasmine.createSpy().and.returnValue(of([]));
    clientService.loanHose = jasmine.createSpy().and.returnValue(hoseRequest);
    clientService.getClientLoanedHoses = jasmine.createSpy().and.returnValue(of([]));
    clientService.getHeatersForClient = jasmine.createSpy().and.returnValue(of([]));
    clientService.getHeatEquipmentNotReturned = jasmine.createSpy().and.returnValue(of([]));
    mainService.loanHeaterToClient = jasmine.createSpy().and.returnValue(heaterRequest);
    spyOn(component, 'getHeaterStatuses');

    component.clientId = 1;
    component.isAdmin = true;

    component.loanTank();
    component.loanTank();
    component.loanHose();
    component.loanHose();
    component.loanHeater();
    component.loanHeater();

    expect(clientService.loanTank).toHaveBeenCalledTimes(1);
    expect(clientService.loanHose).toHaveBeenCalledTimes(1);
    expect(mainService.loanHeaterToClient).toHaveBeenCalledTimes(1);
    expect(component.isAddingTank).toBeTrue();
    expect(component.isAddingHose).toBeTrue();
    expect(component.isAddingHeater).toBeTrue();

    tankRequest.complete();
    hoseRequest.complete();
    heaterRequest.complete();

    expect(component.isAddingTank).toBeFalse();
    expect(component.isAddingHose).toBeFalse();
    expect(component.isAddingHeater).toBeFalse();
  });

  it('shows warnings before resource center alerts', () => {
    const warningNote = new Note();
    warningNote.source = 'WARNING';
    warningNote.note = 'Warning note';
    warningNote.created_at = new Date('2024-01-01');

    const resourceCenterAlert = new Note();
    resourceCenterAlert.source = 'RESOURCE CENTER ALERT';
    resourceCenterAlert.note = 'Resource center alert';
    resourceCenterAlert.created_at = new Date('2024-01-02');

    component.notes = [resourceCenterAlert, warningNote];
    const alertSpy = spyOn(window, 'alert');

    (component as any).showWarningAndResourceCenterAlerts();

    expect(window.alert).toHaveBeenCalledTimes(2);
    expect(alertSpy.calls.allArgs()[0][0]).toContain('Warning note');
    expect(alertSpy.calls.allArgs()[1][0]).toContain('Resource center alert');
  });
});
