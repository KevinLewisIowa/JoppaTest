import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, FormControl, UntypedFormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from "@angular/router";
import { MainService } from "app/services/main.service";
import { LocationCamp } from '../models/location-camp';
import { Route } from 'app/models/route';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
    selector: 'app-create-location-camp',
    templateUrl: './create-location-camp.component.html',
    styleUrls: ['./create-location-camp.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CreateLocationCampComponent implements OnInit, OnDestroy {
  theLocationCamp: LocationCamp;
  locationCampForm: UntypedFormGroup;
  theRoute: Route;
  routes: Route[];
  isAdmin: boolean;
  private destroy$ = new Subject<void>();
  constructor(private router: Router, private mainService: MainService,
              private fb: UntypedFormBuilder) { }

  ngOnInit() {
    this.theRoute = new Route();
    let routeId: number = JSON.parse(window.localStorage.getItem('routeId'));
    this.isAdmin = JSON.parse(window.localStorage.getItem('isAdmin'));
    this.mainService.getRoute(routeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((route: Route) => {
        console.log(route);
        this.theRoute = route;
      }, error => console.log(error));

    this.mainService.getTheRoutes()
      .pipe(takeUntil(this.destroy$))
      .subscribe(routes => {
        this.routes = routes;
      });

    this.theLocationCamp = new LocationCamp();
    this.locationCampForm = this.fb.group({
      name: '',
      notes: '',
      position: '',
      route_id: [routeId || '', Validators.required],
      expected_arrival_time: '',
      remain_on_route: false,
      heat_route_only: false,
    });
    
    this.locationCampForm.get('name').setValidators(Validators.required);
    this.locationCampForm.get('position').setValidators(Validators.required);
  }

  back() {
    let routeId: number = JSON.parse(window.localStorage.getItem('routeId'));
    this.router.navigate([`route/${routeId}`]);
  }

  submitLocationCamp() {
    const routeId = Number(this.locationCampForm.get('route_id').value);
    if (!routeId) {
      this.router.navigate(['routes']);
      return;
    }
    this.theLocationCamp.route_id = routeId;
    this.theLocationCamp.name = this.locationCampForm.get('name').value;
    this.theLocationCamp.is_active = true;
    this.theLocationCamp.notes = this.locationCampForm.get('notes').value;
    this.theLocationCamp.position = this.locationCampForm.get('position').value;
    this.theLocationCamp.expected_arrival_time = this.locationCampForm.get('expected_arrival_time').value;
    this.theLocationCamp.remain_on_route = this.locationCampForm.get('remain_on_route').value;
    this.theLocationCamp.heat_route_only = this.locationCampForm.get('heat_route_only').value;
    this.mainService.insertLocationCamp(this.theLocationCamp)
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        console.log(data);
        this.router.navigate([`route/${routeId}`]);
      }, error => {console.log(error)});
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
