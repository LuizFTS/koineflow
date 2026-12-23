import { Injectable } from '@angular/core';
import { DEFAULT_HUB_DATA } from '../data/hub.mock';
import { HubDashboardData } from '../models/hub.models';

@Injectable({ providedIn: 'root' })
export class HubService {
  getDashboardData(): HubDashboardData {
    return DEFAULT_HUB_DATA;
  }
}
