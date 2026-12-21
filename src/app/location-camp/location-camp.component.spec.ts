import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { Client } from '../models/client';
import { ClientService } from '../services/client.service';
import { MainService } from '../services/main.service';
import { LocationCampComponent } from './location-camp.component';

describe('LocationCampComponent', () => {
  let component: LocationCampComponent;
  let fixture: ComponentFixture<LocationCampComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [LocationCampComponent],
      providers: [
        { provide: MainService, useValue: {} },
        { provide: ClientService, useValue: {} },
        { provide: Router, useValue: {} },
        { provide: ActivatedRoute, useValue: { params: of({}), snapshot: { params: { id: 2 } } } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LocationCampComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should sort clients by name and by last interaction date', () => {
    component.clients = [
      { first_name: 'Zoe', last_name: 'Adams', last_interaction_date: new Date('2024-01-01') } as Client,
      { first_name: 'Amy', last_name: 'Brown', last_interaction_date: new Date('2023-01-01') } as Client,
      { first_name: 'Mia', last_name: 'Clark', last_interaction_date: new Date('2025-01-01') } as Client
    ];

    component.currentSortColumn = 'lastInteraction';
    component.sortClients('name');
    expect(component.clients[0].first_name).toBe('Amy');

    component.sortClients('name');
    expect(component.clients[0].first_name).toBe('Zoe');

    component.sortClients('lastInteraction');
    expect(component.clients[0].first_name).toBe('Mia');
  });

  it('should use the dwelling summary returned from dwelling history', () => {
    const client = { id: 7, current_dwelling: 'Apartment' } as Client;
    const mainService = TestBed.inject(MainService) as any;
    mainService.getClientsForCampSummary = jasmine.createSpy().and.returnValue(of([client]));
    spyOn<any>(component, 'loadCampNotes');
    component.heatRoute = false;
    component['loadClientsForCamp']();

    expect(mainService.getClientsForCampSummary).toHaveBeenCalledWith(component.locationCampId);
    expect(client.current_dwelling).toBe('Apartment');
    expect(component.clients).toEqual([client]);
  });

  it('should automatically record weekend Outreach attendance as yes, yes, no', () => {
    spyOn(Date.prototype, 'getDay').and.returnValue(6);
    const clientService = TestBed.inject(ClientService) as any;
    clientService.insertClientAppearance = jasmine.createSpy().and.returnValue(of({ id: 10 }));
    clientService.getClientAttendanceForRoute = jasmine.createSpy().and.returnValue(of([]));
    clientService.updateClient = jasmine.createSpy().and.returnValue(of({}));
    component.route = { is_aftercare: false } as any;
    component.heatRoute = false;
    component.isAdmin = true;
    component.routeId = 1;

    component.clientSelected({ id: 7 } as Client);

    const attendance = clientService.insertClientAppearance.calls.mostRecent().args[0];
    expect(attendance.was_seen).toBe(true);
    expect(attendance.serviced).toBe(true);
    expect(attendance.still_lives_here).toBe(false);
    expect(clientService.getClientAttendanceForRoute).toHaveBeenCalledWith(1);
  });

  it('should preserve weekday attendance behavior when adding a client', () => {
    spyOn(Date.prototype, 'getDay').and.returnValue(1);
    const clientService = TestBed.inject(ClientService) as any;
    clientService.insertClientAppearance = jasmine.createSpy().and.returnValue(of({ id: 10 }));
    clientService.updateClient = jasmine.createSpy().and.returnValue(of({}));
    component.route = { is_aftercare: false } as any;
    component.heatRoute = false;
    component.isAdmin = true;

    component.clientSelected({ id: 7 } as Client);

    const attendance = clientService.insertClientAppearance.calls.mostRecent().args[0];
    expect(attendance.was_seen).toBe(false);
    expect(attendance.serviced).toBe(false);
    expect(attendance.still_lives_here).toBe(true);
  });

  it('should mark a just-visiting client as seen and serviced without moving them', () => {
    const clientService = TestBed.inject(ClientService) as any;
    clientService.insertClientAppearance = jasmine.createSpy().and.returnValue(of({ id: 11 }));
    clientService.getClientAttendanceForRoute = jasmine.createSpy().and.returnValue(of([]));
    clientService.updateClient = jasmine.createSpy().and.returnValue(of({}));
    component.route = { is_aftercare: false } as any;
    component.heatRoute = false;
    component.isAdmin = false;
    component.routeId = 1;
    const client = { id: 8, current_camp_id: 42, previous_camp_id: 7 } as Client;

    component.justVisitingSelected(client);

    const attendance = clientService.insertClientAppearance.calls.mostRecent().args[0];
    expect(attendance.location_camp_id).toBe(2);
    expect(attendance.was_seen).toBe(true);
    expect(attendance.serviced).toBe(true);
    expect(attendance.still_lives_here).toBe(false);
    expect(clientService.updateClient).not.toHaveBeenCalled();
    expect(client.current_camp_id).toBe(42);
    expect(client.previous_camp_id).toBe(7);
    expect(clientService.getClientAttendanceForRoute).toHaveBeenCalledWith(1);
  });

  it('should pass weekend Outreach context when creating a client from a stop', () => {
    spyOn(Date.prototype, 'getDay').and.returnValue(0);
    const router = TestBed.inject(Router) as any;
    router.navigate = jasmine.createSpy('navigate');
    component.route = { is_aftercare: false } as any;
    component.heatRoute = false;

    component.createClient();

    expect(router.navigate).toHaveBeenCalledWith(['/createClient'], {
      state: { isWeekendOutreach: true }
    });
  });
});
