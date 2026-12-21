import { Injectable } from "@angular/core";
import { HttpHeaders, HttpClient, HttpParams, HttpErrorResponse } from "@angular/common/http";
import { Observable, BehaviorSubject, throwError } from "rxjs";
import { Route } from "../models/route";
import { Client } from "../models/client";
import { Heater } from "../models/heater";
import { LocationCamp } from "app/models/location-camp";
import { RouteInstance } from "../models/route-instance";
import { RouteInstanceHeaterInteraction } from "app/models/route-instance-heater-interaction";
import { Router } from "@angular/router";
import { RouteInstanceTankHoseInteraction } from "app/models/route-instance-tank-hose-interaction";
import { Inventory } from "app/admin-reports/inventory-report/inventory-report.component";
import { environment } from "environments/environment";
import { catchError, map } from "rxjs/operators";
import { RequestedItem } from "app/models/requested-item";
import { CampNote } from "app/models/camp-note";

export interface PaginatedCampListingResponse {
  camps: LocationCamp[];
  total: number;
  message?: string;
}

export interface RouteOverviewSummary {
  route: Route;
  camps: LocationCamp[];
  pet_counts: {
    totals: { [petType: string]: number };
  };
  message?: string;
}

export interface AdminCreationResponse {
  admin: AdminAccount;
  temp_password: string;
  message: string;
}

export interface AdminAccount {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  requires_password_change: boolean;
  active: boolean;
}

export interface AdminPasswordResetResponse {
  admin: AdminAccount;
  temp_password: string;
  message: string;
}

export type AdminRole = "admin" | "super_admin";

@Injectable()
export class MainService {
  public showEndRoute: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(
    true
  );
  public showAdminHome: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(
    false
  );
  private apiUrl = (environment.api_url || '').replace(/\/+$/, '/') || '/';

  private buildApiUrl(path: string): string {
    const normalizedBase = (environment.api_url || '').replace(/\/+$/, '');
    const normalizedPath = path.replace(/^\/+/, '');
    return `${normalizedBase}/${normalizedPath}`;
  }

  constructor(private http: HttpClient, private router: Router) {
    console.log(this.apiUrl);
  }
  private buildAuthHeaders(): HttpHeaders {
    const token = window.localStorage.getItem("apiToken");
    if (token) {
      return new HttpHeaders({
        "Content-Type": "application/json",
        Authorization: token,
      });
    }
    return new HttpHeaders({
      "Content-Type": "application/json",
    });
  }
  getRoutes() {
    const myHeader = this.buildAuthHeaders();
    return this.http.get(this.apiUrl + `routes`, { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res;
      }),
      catchError(this.handleError)
    );
  }

  getRouteById(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http.get(this.apiUrl + `routes/${id}`, { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res;
      }),
      catchError(this.handleError)
    );
  }

  attemptLogin(thePassword: string) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `attemptLogin?passWrd=${thePassword}`)
      .pipe(
        map((response) => {
          return response;
        }),
        catchError(this.handleError)
      );
  }

  getTheRoutes() {
    const myHeader = this.buildAuthHeaders();
    return this.http.get(this.apiUrl + `routes`, { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res;
      }),
      catchError(this.handleError)
    );
  }

  getRouteInstancesForDate(date: Date, routeId: number) {
    const myHeader = this.buildAuthHeaders();

    return this.http
      .get(
        this.apiUrl + `getRouteInstancesForDate?date=${date}&routeId=${routeId}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res as RouteInstance;
        }),
        catchError(this.handleError)
      );
  }

  getActiveRouteInstanceForRoute(routeId: number, heatRoute: boolean) {
    const myHeader = this.buildAuthHeaders();

    return this.http
      .get(
        this.apiUrl + `getActiveRouteInstanceForRoute?routeId=${routeId}&heatRoute=${heatRoute}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res as RouteInstance;
        }),
        catchError(this.handleError)
      );
  }

  getLatestRouteInstanceInfoForRoute(routeInstanceId: number) {
    const myHeader = this.buildAuthHeaders();

    return this.http
      .get(
        this.apiUrl +
        `getRouteSummaryInfoForRoute?routeInstanceId=${routeInstanceId}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res as RouteInstance;
        }),
        catchError(this.handleError)
      );
  }

  getInventorySummary() {
    const myHeader = this.buildAuthHeaders();

    return this.http.get(this.apiUrl + `getAdminInventoryReport?`, { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res as Inventory;
      }),
      catchError(this.handleError)
    );
  }

  mergeDuplicateClient(duplicateClientId: number, activeClientId: number) {
    const myHeader = this.buildAuthHeaders();

    return this.http.get(this.apiUrl + `removeDuplicateClient?duplicateClientId=${duplicateClientId}&activeClientId=${activeClientId}`, { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res;
      }),
      catchError(this.handleError)
    );
  }

  getNotesForRouteInstance(routeInstanceId: number) {
    const myHeader = this.buildAuthHeaders();

    return this.http
      .get(
        this.apiUrl +
        `getNotesForRouteInstance?routeInstanceId=${routeInstanceId}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getHeatEquipmentPerRoute() {
    const myHeader = this.buildAuthHeaders();

    return this.http.get(this.apiUrl + `getHeatEquipmentPerRoute`, { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res;
      }),
      catchError(this.handleError)
    );
  }

  insertRoute(theRoute: Route) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(this.apiUrl + `routes`, { route: theRoute }, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  insertCampNote(theNote: CampNote) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `location_camp_notes`,
        { location_camp_note: theNote },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  updateCampNote(note: CampNote) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl + `location_camp_notes/${note.id}`,
        { note: note },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getCampNotes(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getCampNotes?locationCampId=${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  removeCampNote(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .delete(this.apiUrl + `location_camp_notes/${id}`, { headers: myHeader })
      .pipe(
        map((res) => {
          return true;
        }),
        catchError(this.handleError)
      );
  }

  setNewPassword(thePassword: string) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `setNewPassword?pswrd=${thePassword}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  insertRouteInstanceTankHoseInteraction(
    theRouteInstanceTanksHoses: RouteInstanceTankHoseInteraction
  ) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `route_instance_tank_hose_interactions`,
        { route_instance_tank_hose_interaction: theRouteInstanceTanksHoses },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  insertRouteInstance(routeInstance: RouteInstance): any {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `route_instances`,
        { route_instance: routeInstance },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  insertLocationCamp(theLocationCamp: LocationCamp) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `location_camps`,
        { location_camp: theLocationCamp },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  checkoutHeater(
    theRouteInstanceHeaterInteraction: RouteInstanceHeaterInteraction
  ) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `route_instance_heater_interactions`,
        {
          route_instance_heater_interaction: theRouteInstanceHeaterInteraction,
        },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  updateCampRoutePosition(campId: number, routeId: number, position: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http.get(this.apiUrl + `updateCampRoutePosition?campId=${campId}&routeId=${routeId}&position=${position}`, { headers: myHeader }).pipe(map((res: any) => {
      if (res.message === "invalid-token") {
        window.localStorage.removeItem("apiToken");
        this.router.navigate(["/application-login"]);
      }
      return res;
    }),
      catchError(this.handleError)
    );
  }

  updateLocationCamp(theLocationCamp: LocationCamp) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl + `location_camps/${theLocationCamp.id}`,
        { location_camp: theLocationCamp },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  updateRequestedItem(theItem: RequestedItem) {
    console.log("requestedItem to update: " + JSON.stringify(theItem));
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl + `requested_items/${theItem.id}`,
        { requested_item: theItem },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  updateRoute(theRoute: Route) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl + `routes/${theRoute.id}`,
        { route: theRoute },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  updateRouteInstance(theRouteInstance: RouteInstance) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl + `route_instances/${theRouteInstance.id}`,
        { route_instance: theRouteInstance },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  updateRouteInstanceTankHoseInteraction(
    theRouteInstanceTanksHoses: RouteInstanceTankHoseInteraction
  ) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl +
        `route_instance_tank_hose_interactions/${theRouteInstanceTanksHoses.id}`,
        { route_instance_tank_hose_interaction: theRouteInstanceTanksHoses },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      )
      .subscribe(
        (response) => { },
        (error) => {
          console.log(error);
        }
      );
  }

  updateRouteInstanceHeaterInteraction(
    theRouteInstanceHeaterInteraction: RouteInstanceHeaterInteraction
  ) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl +
        `route_instance_heater_interactions/${theRouteInstanceHeaterInteraction.id}`,
        {
          route_instance_heater_interaction: theRouteInstanceHeaterInteraction,
        },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      )
      .subscribe(
        (response) => { },
        (error) => console.log(error)
      );
  }

  getClientHasFulfilledItems(clientId: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getClientHasFulfilledItems?clientId=${clientId}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  isHeaterCheckedOutOnOtherRoute(heaterId: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(
        this.apiUrl + `isHeaterCheckedOutOnOtherRoute?heaterId=${heaterId}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  insertHeater(theHeater: Heater) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `heaters`,
        { heater: theHeater },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  loanHeaterToClient(clientId: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .post(
        this.apiUrl + `clients/${clientId}/loan_heater`,
        {},
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res as Heater;
        }),
        catchError(this.handleError)
      );
  }

  getRoute(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `routes/${id}`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getRouteOverviewSummary(routeId: number, heatRoute: boolean) {
    const myHeader = this.buildAuthHeaders();
    const params = new HttpParams()
      .set("routeId", String(routeId ?? ""))
      .set("heatRoute", String(heatRoute ?? false));

    return this.http
      .get<RouteOverviewSummary>(this.apiUrl + "getRouteOverviewSummary", {
        headers: myHeader,
        params
      })
      .pipe(
        map((res: RouteOverviewSummary) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getCampListing() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getCampListing`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getPaginatedCampListing(query: string, page: number, pageSize: number, sortBy: string, sortDirection: string) {
    const myHeader = this.buildAuthHeaders();
    const params = new HttpParams()
      .set("query", query)
      .set("page", page.toString())
      .set("page_size", pageSize.toString())
      .set("sort_by", sortBy)
      .set("sort_direction", sortDirection);

    return this.http
      .get<PaginatedCampListingResponse>(this.apiUrl + "getPaginatedCampListing", {
        headers: myHeader,
        params
      })
      .pipe(
        map((res: PaginatedCampListingResponse) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getRouteListing() {
    const myHeader = this.buildAuthHeaders();
    return this.http.get(this.apiUrl + "getRouteListing", { headers: myHeader }).pipe(
      map((res: any) => {
        if (res.message === "invalid-token") {
          window.localStorage.removeItem("apiToken");
          this.router.navigate(["/application-login"]);
        }
        return res as Route[];
      }),
      catchError(this.handleError)
    );
  }

  getCampsForRoute(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getCampsForRoute?routeId=${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getClientCountForRoute(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getClientCountForRoute?routeId=${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Fetch aggregated pet counts for a route.
   * Expected backend JSON: { dogs: number, cats: number, per_camp: { [campId]: { dogs: n, cats: m } } }
   */
  getRoutePetCounts(routeId: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getRoutePetCounts?routeId=${routeId}`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getRouteInstance(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `route_instances/${id}`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getCheckedOutHeaters(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getCheckedOutHeaters?routeInstanceId=${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getClientsForCamp(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getClientsForCamp?locationCampId=${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getClientsForCampSummary(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getClientsForCampSummary?locationCampId=${id}`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res as Client[];
        }),
        catchError(this.handleError)
      );
  }

  getRouteCampsLongLat(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getRouteCampsLongLat?routeId=${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getLocationCamp(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `location_camps/${id}`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getAdminRouteNumberMeals() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getAdminRouteNumberMeals`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getAdminRouteUndeliveredItems() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getAdminRouteUndeliveredItems`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getAdminRouteUnfulfilledGoalsNextSteps() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getAdminRouteUnfulfilledGoalsNextSteps`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getAdminRouteUnfulfilledPrayerRequestsNeeds(filterDate: string) {
    const myHeader = this.buildAuthHeaders();

    // Pass the filterDate as a query parameter
    return this.http
      .get(this.apiUrl + `getAdminRouteUnfulfilledPrayerRequestsNeeds?filterDate=${filterDate}`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getHeaterListing() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getHeaterListing`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getTankListing() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getTankListing`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getHoseListing() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getHoseListing`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getHeaterTypes() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getHeaterTypes`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getHeaterStatuses() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getHeaterStatuses`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getSeenServicedReport(fromDate: Date, toDate: Date) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(
        this.apiUrl +
        `seen_and_serviced_report?fromDate=${fromDate}&toDate=${toDate}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getFirstTimeHomelessnessReport() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `getFirstTimeHomelessnessReport`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getClientAttendanceHistory(
    clientId: number,
    fromDate: string,
    toDate: string
  ) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(
        this.apiUrl +
        `clientAttendanceHistory?clientId=${clientId}&fromDate=${fromDate}&toDate=${toDate}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  checkInAllHeaters() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `checkInAllHeaters`, { headers: myHeader })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getAvailableHeaters(routeInstanceId: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(
        this.apiUrl + `getAvailableHeaters?routeInstanceId=${routeInstanceId}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getRouteInstanceHeaterInteractions(): Observable<
    RouteInstanceHeaterInteraction[]
  > {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `route_instance_heater_interactions`, {
        headers: myHeader,
      })
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  removeRouteInstanceHeaterInteraction(id: number) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .delete(this.apiUrl + `route_instance_heater_interactions/${id}`, {
        headers: myHeader,
      })
      .pipe(
        map((res) => {
          return true;
        }),
        catchError(this.handleError)
      );
  }

  checkInHeater(
    theRouteInstanceHeaterInteraction: RouteInstanceHeaterInteraction
  ) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .patch(
        this.apiUrl +
        `route_instance_heater_interactions/${theRouteInstanceHeaterInteraction.id}`,
        {
          route_instance_heater_interaction: theRouteInstanceHeaterInteraction,
        },
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  getOverallAttendanceReport(startDate: string, endDate: string) {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(
        this.apiUrl +
        `getOverallAttendanceReport?startDate=${startDate}&endDate=${endDate}`,
        { headers: myHeader }
      )
      .pipe(
        map((res: any) => {
          if (res.message === "invalid-token") {
            window.localStorage.removeItem("apiToken");
            this.router.navigate(["/application-login"]);
          }
          return res;
        }),
        catchError(this.handleError)
      );
  }

  // NEW ADMIN LOGIN METHODS
  
  /**
   * Attempt admin login with email and password
   */
  attemptAdminLogin(email: string, password: string) {
    const loginUrl = this.buildApiUrl('admin_login');
    console.log('[MainService] admin login request', {
      url: loginUrl,
      email
    });

    return this.http
      .post(loginUrl, { email, password })
      .pipe(
        map((response: any) => {
          console.log('[MainService] admin login response', response);
          if (response.message === "invalid-token" || response.message === "token-expired") {
            window.localStorage.removeItem("apiToken");
            window.localStorage.removeItem("tokenExpires");
            this.router.navigate(["/application-login"]);
          }
          return response;
        }),
        catchError((error) => {
          console.log('[MainService] admin login http error', error);
          return this.handleError(error);
        })
      );
  }

  /**
   * Change admin password
   */
  changeAdminPassword(passwordData: { current_password: string; new_password: string; confirm_password: string }) {
    const myHeader = this.buildAuthHeaders();
    const changePasswordUrl = this.buildApiUrl('admin_profile/change_password');
    console.log('[MainService] change password request', {
      url: changePasswordUrl,
      hasToken: !!window.localStorage.getItem('apiToken')
    });

    return this.http
      .patch(changePasswordUrl, passwordData, { headers: myHeader })
      .pipe(
        map((response: any) => {
          if (response.message === "invalid-token" || response.message === "token-expired") {
            window.localStorage.removeItem("apiToken");
            window.localStorage.removeItem("tokenExpires");
            this.router.navigate(["/application-login"]);
          }
          return response;
        }),
        catchError((error) => {
          console.log('[MainService] change password http error', {
            status: error.status,
            url: error.url,
            body: error.error
          });
          return this.handleError(error);
        })
      );
  }

  /**
   * Get current admin profile information
   */
  getAdminProfile() {
    const myHeader = this.buildAuthHeaders();
    return this.http
      .get(this.apiUrl + `admin_profile`, { headers: myHeader })
      .pipe(
        map((response: any) => {
          if (response.message === "invalid-token" || response.message === "token-expired") {
            window.localStorage.removeItem("apiToken");
            window.localStorage.removeItem("tokenExpires");
            this.router.navigate(["/application-login"]);
          }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  createAdmin(admin: {
    email: string;
    first_name: string;
    last_name: string;
    role: AdminRole;
  }) {
    return this.http
      .post<AdminCreationResponse>(
        this.buildApiUrl("admins"),
        { admin },
        { headers: this.buildAuthHeaders() }
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            window.localStorage.removeItem("apiToken");
            window.localStorage.removeItem("tokenExpires");
            window.localStorage.removeItem("adminEmail");
            window.localStorage.removeItem("adminRole");
            window.localStorage.removeItem("isAdmin");
            this.router.navigate(["/application-login"]);
          }
          return throwError(() => error);
        })
      );
  }

  getAdmins() {
    return this.http
      .get<AdminAccount[]>(this.buildApiUrl("admins"), {
        headers: this.buildAuthHeaders(),
      })
      .pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            window.localStorage.removeItem("apiToken");
            window.localStorage.removeItem("tokenExpires");
            window.localStorage.removeItem("adminEmail");
            window.localStorage.removeItem("adminRole");
            window.localStorage.removeItem("isAdmin");
            this.router.navigate(["/application-login"]);
          }
          return throwError(() => error);
        })
      );
  }

  resetAdminPassword(adminId: number, confirmEmail: string) {
    return this.http
      .post<AdminPasswordResetResponse>(
        this.buildApiUrl(`admins/${adminId}/reset_password`),
        { confirm_email: confirmEmail },
        { headers: this.buildAuthHeaders() }
      )
      .pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            window.localStorage.removeItem("apiToken");
            window.localStorage.removeItem("tokenExpires");
            window.localStorage.removeItem("adminEmail");
            window.localStorage.removeItem("adminRole");
            window.localStorage.removeItem("isAdmin");
            this.router.navigate(["/application-login"]);
          }
          return throwError(() => error);
        })
      );
  }

  /**
   * Check if admin token is expired
   */
  isTokenExpired(): boolean {
    const expiresAt = window.localStorage.getItem("tokenExpires");
    if (!expiresAt) {
      return true;
    }
    return new Date().getTime() >= parseInt(expiresAt, 10);
  }

  private handleError(error: any): Promise<any> {
    if (error.status === 401 || error.error?.type === "invalid-token" || error.error?.type === "token-expired") {
      window.localStorage.removeItem("apiToken");
      window.localStorage.removeItem("tokenExpires");
      window.localStorage.removeItem("adminEmail");
      window.localStorage.removeItem("adminRole");
      window.localStorage.removeItem("isAdmin");
      this.router.navigate(["/application-login"]);
    }
    console.error("An error occurred", error); // for demo purposes only
    return Promise.reject(error.message || error);
  }
}

/*
Copyright 2017 Google Inc. All Rights Reserved.
Use of this source code is governed by an MIT-style license that
can be found in the LICENSE file at http://angular.io/license
*/
