import { Component, OnInit, ChangeDetectionStrategy } from "@angular/core";
import { Router } from "@angular/router";
import { Appearance } from "app/models/appearance";
import { faSignOutAlt } from "@fortawesome/free-solid-svg-icons";
import { MainService } from "app/services/main.service";

@Component({
    selector: "app-admin-home",
    templateUrl: "./admin-home.component.html",
    styleUrls: ["./admin-home.component.css"],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AdminHomeComponent implements OnInit {
  constructor(private mainService: MainService, private router: Router) {}

  signOutIcon = faSignOutAlt;
  isAdmin: boolean;
  adminEmail: string;
  isSuperAdmin: boolean;
  routeInstanceId: number;

  ngOnInit() {
    this.isAdmin = JSON.parse(window.localStorage.getItem("isAdmin"));
    this.adminEmail = window.localStorage.getItem("adminEmail");
    this.isSuperAdmin = window.localStorage.getItem("adminRole") === "super_admin";
    this.mainService.showAdminHome.next(this.isAdmin);
    this.routeInstanceId = JSON.parse(
      window.localStorage.getItem("routeInstance")
    );
    this.mainService.showEndRoute.next(this.routeInstanceId != null);
  }

  signOut() {
    window.localStorage.clear();
    this.mainService.showAdminHome.next(false);
    this.router.navigate(['/application-login']);
  }

  openAdminReports() {
    this.router.navigate(["/admin/reports"]);
  }

  openPetFoodAdder() {
    this.router.navigate(["/admin/petFoodAdder"]);
  }

  goToRoutes() {
    this.router.navigate(["routes"]);
  }

  openChangeRegularPassword() {
    this.router.navigate(["changeRegularPassword"]);
  }

  openChangeAdminPassword() {
    this.router.navigate(["change-password"]);
  }

  openAdminUsers() {
    this.router.navigate(["/admin/users"]);
  }

  goToClientListing() {
    this.setRouteAttendance();
    this.router.navigate(["/admin/clientListing"]);
  }

  goToCampListing() {
    this.router.navigate(["/admin/campListing"]);
  }

  openMergeDuplicates() {
    this.router.navigate(["/admin/mergeDuplicates"]);
  }

  setRouteAttendance() {
    if (JSON.parse(window.localStorage.getItem("RouteAttendance")) == null) {
      let routeAttendanceList: Appearance[] = [];
      window.localStorage.setItem(
        "RouteAttendance",
        JSON.stringify(routeAttendanceList)
      );
    }
  }

  openInactiveUpdater() {
    this.router.navigate(["/admin/inactiveUpdater"]);
  }

  // createNewHeater() {
  //   this.router.navigate([`heaterNew`]);
  // }

  // checkInAllHeaters() {
  //   this.router.navigate(["/admin/checkInAllHeaters"]);
  // }
}
