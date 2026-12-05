import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, EventEmitter, Output } from '@angular/core';

import { AdminMergeDuplicatesComponent } from './admin-merge-duplicates.component';

@Component({ selector: 'app-client-search', template: '', standalone: false })
class ClientSearchStubComponent {
  @Output() clientSelected = new EventEmitter();

  showModal() {}
}

describe('AdminMergeDuplicatesComponent', () => {
  let component: AdminMergeDuplicatesComponent;
  let fixture: ComponentFixture<AdminMergeDuplicatesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AdminMergeDuplicatesComponent, ClientSearchStubComponent]
    });
    fixture = TestBed.createComponent(AdminMergeDuplicatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
