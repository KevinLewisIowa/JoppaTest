import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-location-clients',
    templateUrl: './location-clients.component.html',
    styleUrls: ['./location-clients.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LocationClientsComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
