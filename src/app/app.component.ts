import { Component, OnInit, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent implements OnInit {
  title = 'app works!';
  @ViewChild('errorModal', {static: false}) theModal: ElementRef;
  displayError = false;
  apiErrorText = '';

  constructor(private modalService: NgbModal) {
    
  }

  ngOnInit() {
    
  }
}
