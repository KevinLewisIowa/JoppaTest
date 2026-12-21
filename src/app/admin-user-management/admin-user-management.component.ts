import { Component, ChangeDetectionStrategy } from "@angular/core";
import { UntypedFormBuilder, UntypedFormGroup, Validators } from "@angular/forms";
import { HttpErrorResponse } from "@angular/common/http";
import {
  AdminAccount,
  AdminCreationResponse,
  AdminPasswordResetResponse,
  MainService,
} from "app/services/main.service";

@Component({
    selector: "app-admin-user-management",
    templateUrl: "./admin-user-management.component.html",
    styleUrls: ["./admin-user-management.component.css"],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AdminUserManagementComponent {
  adminForm: UntypedFormGroup;
  isSubmitting = false;
  isLookingUpAdmin = false;
  isResettingPassword = false;
  errorMessage = "";
  resetErrorMessage = "";
  createdAdmin: AdminCreationResponse = null;
  adminToReset: AdminAccount = null;
  resetResult: AdminPasswordResetResponse = null;
  resetConfirmationEmail = "";
  resetEmailForm: UntypedFormGroup;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private mainService: MainService
  ) {
    this.adminForm = this.formBuilder.group({
      first_name: ["", Validators.required],
      last_name: ["", Validators.required],
      email: ["", [Validators.required, Validators.email]],
      role: ["admin", Validators.required],
    });
    this.resetEmailForm = this.formBuilder.group({
      email: ["", [Validators.required, Validators.email]],
    });
  }

  findAdminToReset() {
    const emailControl = this.resetEmailForm.get("email");
    const email = (emailControl.value || "").trim().toLowerCase();
    emailControl.setValue(email);
    this.adminToReset = null;
    this.resetResult = null;
    this.resetConfirmationEmail = "";
    this.resetErrorMessage = "";

    if (this.isLookingUpAdmin || !this.resetEmailForm.valid) {
      this.resetEmailForm.markAllAsTouched();
      return;
    }

    this.isLookingUpAdmin = true;
    this.mainService.getAdmins().subscribe(
      (admins) => {
        this.adminToReset = admins.find(
          (admin) => admin.email.toLowerCase() === email
        ) || null;
        if (!this.adminToReset) {
          this.resetErrorMessage = "No active admin account was found with that email.";
        }
        this.isLookingUpAdmin = false;
      },
      (error: HttpErrorResponse) => {
        this.resetErrorMessage =
          error.error && error.error.message
            ? error.error.message
            : "Admin accounts could not be loaded. Please try again.";
        this.isLookingUpAdmin = false;
      }
    );
  }

  resetAdminPassword() {
    if (
      this.isResettingPassword ||
      !this.adminToReset ||
      this.resetConfirmationEmail.trim().toLowerCase() !==
        this.adminToReset.email.toLowerCase()
    ) {
      return;
    }

    this.isResettingPassword = true;
    this.resetErrorMessage = "";
    this.resetResult = null;
    this.mainService
      .resetAdminPassword(this.adminToReset.id, this.adminToReset.email)
      .subscribe(
      (response) => {
        this.resetResult = response;
        this.adminToReset = null;
        this.resetConfirmationEmail = "";
        this.isResettingPassword = false;
      },
      (error: HttpErrorResponse) => {
        this.resetErrorMessage = error.error && Array.isArray(error.error.errors)
          ? error.error.errors.join(" ")
          : error.error && error.error.message
          ? error.error.message
          : "The password could not be reset. Please try again.";
        this.isResettingPassword = false;
      }
    );
  }

  resetAnotherAdmin() {
    this.resetResult = null;
    this.resetEmailForm.reset({ email: "" });
    this.adminToReset = null;
    this.resetConfirmationEmail = "";
    this.resetErrorMessage = "";
  }

  createAdmin() {
    if (this.isSubmitting) {
      this.adminForm.markAllAsTouched();
      return;
    }

    const formValue = this.adminForm.getRawValue();
    const normalizedFormValue = {
      first_name: (formValue.first_name || "").trim(),
      last_name: (formValue.last_name || "").trim(),
      email: (formValue.email || "").trim().toLowerCase(),
      role: formValue.role,
    };
    this.adminForm.patchValue(normalizedFormValue, { emitEvent: false });
    if (this.adminForm.invalid) {
      this.adminForm.markAllAsTouched();
      return;
    }

    this.errorMessage = "";
    this.createdAdmin = null;
    this.isSubmitting = true;
    const role = normalizedFormValue.role;
    if (role !== "admin" && role !== "super_admin") {
      this.errorMessage = "Select a valid admin role.";
      this.isSubmitting = false;
      return;
    }

    this.mainService
      .createAdmin({
        first_name: normalizedFormValue.first_name,
        last_name: normalizedFormValue.last_name,
        email: normalizedFormValue.email,
        role,
      })
      .subscribe(
        (response) => {
          this.createdAdmin = response;
          this.adminForm.reset({
            first_name: "",
            last_name: "",
            email: "",
            role: "admin",
          });
          this.isSubmitting = false;
        },
        (error: HttpErrorResponse) => {
          this.errorMessage =
            error.error && Array.isArray(error.error.errors)
              ? error.error.errors.join(" ")
              : error.error && error.error.message
              ? error.error.message
              : "The admin account could not be created. Please try again.";
          this.isSubmitting = false;
        }
      );
  }
}
