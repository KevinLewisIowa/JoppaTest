import { CommonModule } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { of, throwError } from "rxjs";
import { AdminCreationResponse, MainService } from "app/services/main.service";
import { AdminUserManagementComponent } from "./admin-user-management.component";

describe("AdminUserManagementComponent", () => {
  let component: AdminUserManagementComponent;
  let fixture: ComponentFixture<AdminUserManagementComponent>;
  let mainService: jasmine.SpyObj<MainService>;

  beforeEach(async () => {
    mainService = jasmine.createSpyObj<MainService>("MainService", [
      "createAdmin",
      "getAdmins",
      "resetAdminPassword",
    ]);

    await TestBed.configureTestingModule({
      declarations: [AdminUserManagementComponent],
      imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterTestingModule],
      providers: [{ provide: MainService, useValue: mainService }],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminUserManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("creates a standard admin and displays the returned temporary password", () => {
    const response: AdminCreationResponse = {
      admin: {
        id: 5,
        email: "regina.sarmento@joppa.org",
        first_name: "Regina",
        last_name: "Sarmento",
        role: "admin",
        requires_password_change: true,
        active: true,
      },
      temp_password: "one-time-password",
      message: "Admin created successfully.",
    };
    mainService.createAdmin.and.returnValue(of(response));
    component.adminForm.setValue({
      first_name: " Regina ",
      last_name: " Sarmento ",
      email: " REGINA.SARMENTO@JOPPA.ORG ",
      role: "admin",
    });

    component.createAdmin();

    expect(mainService.createAdmin).toHaveBeenCalledWith({
      first_name: "Regina",
      last_name: "Sarmento",
      email: "regina.sarmento@joppa.org",
      role: "admin",
    });
    expect(component.createdAdmin).toEqual(response);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("one-time-password");
  });

  it("submits super-admin role when selected", () => {
    const response: AdminCreationResponse = {
      admin: {
        id: 6,
        email: "regina.sarmento@joppa.org",
        first_name: "Regina",
        last_name: "Sarmento",
        role: "super_admin",
        requires_password_change: true,
        active: true,
      },
      temp_password: "one-time-password",
      message: "Admin created successfully.",
    };
    mainService.createAdmin.and.returnValue(of(response));
    component.adminForm.setValue({
      first_name: "Regina",
      last_name: "Sarmento",
      email: "regina.sarmento@joppa.org",
      role: "super_admin",
    });

    component.createAdmin();

    expect(mainService.createAdmin).toHaveBeenCalledWith({
      first_name: "Regina",
      last_name: "Sarmento",
      email: "regina.sarmento@joppa.org",
      role: "super_admin",
    });
  });

  it("shows API validation errors when account creation fails", () => {
    mainService.createAdmin.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 422,
            error: { errors: ["Email has already been taken"] },
          })
      )
    );
    component.adminForm.setValue({
      first_name: "Regina",
      last_name: "Sarmento",
      email: "regina.sarmento@joppa.org",
      role: "admin",
    });

    component.createAdmin();

    expect(component.errorMessage).toBe("Email has already been taken");
    expect(component.createdAdmin).toBeNull();
  });

  it("requires the exact target email before resetting an admin password", () => {
    mainService.getAdmins.and.returnValue(
      of([
        {
          id: 8,
          email: "other-admin@example.com",
          first_name: "Other",
          last_name: "Admin",
          role: "admin",
          requires_password_change: false,
          active: true,
        },
      ])
    );
    component.resetEmailForm.setValue({ email: " OTHER-ADMIN@example.com " });

    component.findAdminToReset();

    expect(mainService.getAdmins).toHaveBeenCalled();
    expect(component.adminToReset.email).toBe("other-admin@example.com");
    component.resetConfirmationEmail = "someone-else@example.com";
    component.resetAdminPassword();
    expect(mainService.resetAdminPassword).not.toHaveBeenCalled();
  });

  it("resets the confirmed admin and displays their temporary password", () => {
    const admin = {
      id: 8,
      email: "other-admin@example.com",
      first_name: "Other",
      last_name: "Admin",
      role: "admin",
      requires_password_change: true,
      active: true,
    };
    mainService.resetAdminPassword.and.returnValue(
      of({
        admin,
        temp_password: "one-time-password",
        message: "Password reset successfully.",
      })
    );
    component.adminToReset = admin;
    component.resetConfirmationEmail = admin.email;

    fixture.ngZone.run(() => component.resetAdminPassword());

    expect(mainService.resetAdminPassword).toHaveBeenCalledWith(
      admin.id,
      admin.email
    );
    expect(component.resetResult.temp_password).toBe("one-time-password");
  });
});
