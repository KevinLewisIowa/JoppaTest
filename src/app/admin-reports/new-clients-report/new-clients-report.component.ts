import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ClientService } from '../../services/client.service';
import { Client } from 'app/models/client';
import { Appearance } from 'app/models/appearance';
import { faChevronLeft } from '@fortawesome/free-solid-svg-icons';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
    selector: 'app-new-clients-report',
    templateUrl: './new-clients-report.component.html',
    styleUrls: ['./new-clients-report.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class NewClientsReportComponent implements OnInit, OnDestroy {
  clients: any[] = [];
  private destroy$ = new Subject<void>();
  constructor(private service: ClientService) { };
  backIcon = faChevronLeft;

  ngOnInit() {
    this.service.getClientsNewToCamps()
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.clients = data;
        console.log(JSON.stringify(data));
      }, error => {console.log(error)});
  }

  confirm(theClient: Client) {
    if (theClient.previous_camp_id !== 0) {
      let clientAppearance: Appearance = new Appearance();
      clientAppearance.client_id = theClient.id;
      clientAppearance.location_camp_id = theClient.previous_camp_id;
      clientAppearance.still_lives_here = false;
      clientAppearance.serviced = false;
      clientAppearance.was_seen = false;

      this.service.insertClientAppearance(clientAppearance);
    }
    theClient.previous_camp_id = theClient.current_camp_id;

    this.service.updateClient(theClient)
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.clients = this.clients.filter(w => w.id !== theClient.id);
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

}