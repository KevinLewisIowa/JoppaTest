import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { CustomConfirmationDialogComponent } from './custom-confirmation-dialog.component';

describe('CustomConfirmationDialogComponent', () => {
  let component: CustomConfirmationDialogComponent;
  let fixture: ComponentFixture<CustomConfirmationDialogComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomConfirmationDialogComponent ],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: { title: '', message: '', confirmText: 'OK', dismissText: 'Cancel' }
        }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomConfirmationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
