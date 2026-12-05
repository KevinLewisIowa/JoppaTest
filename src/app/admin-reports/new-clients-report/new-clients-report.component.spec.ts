import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Component } from '@angular/core';

import { NewClientsReportComponent } from './new-clients-report.component';

@Component({ selector: 'app-client-location-modal', template: '', standalone: false })
class ClientLocationModalStubComponent {}

describe('NewClientsReportComponent', () => {
  let component: NewClientsReportComponent;
  let fixture: ComponentFixture<NewClientsReportComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ NewClientsReportComponent, ClientLocationModalStubComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewClientsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
