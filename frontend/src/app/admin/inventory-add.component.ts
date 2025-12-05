import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inventory-add',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page-wrap">
    <header class="app-topbar">
      <div class="brand"><div class="logo">A</div><div><strong>MyApp - Add Server</strong></div></div>
      <div class="actions"><button class="logout-btn" (click)="cancel()">Back</button></div>
    </header>

    <div class="card">
      <h2>Add New Server</h2>
      <form (ngSubmit)="add()">
        <label>Server ID</label>
        <input [(ngModel)]="item.serverId" name="serverId" required />
        <label>Server Name</label>
        <input [(ngModel)]="item.serverName" name="serverName" required />
        <label>OS Version</label>
        <input [(ngModel)]="item.osVersion" name="osVersion" required />
        <label>Status</label>
        <select [(ngModel)]="item.status" name="status" required>
          <option value="">-- Select Status --</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <label>Creation Date</label>
        <input type="date" [(ngModel)]="item.creationDate" name="creationDate" required />
        <button class="btn" type="submit">Create</button>
      </form>
    </div>
  </div>
  `,
  styles: [`.card{background:var(--card-bg); padding:1rem; border-radius:10px; box-shadow:0 6px 18px rgba(0,0,0,0.06)} .card h2{margin-top:0} .card input,.card select{width:100%;padding:8px;margin:8px 0;border-radius:6px;border:1px solid rgba(0,0,0,0.06)}`]
})
export class InventoryAddComponent {
  item: any = { serverId: '', serverName: '', osVersion: '', status: 'Active', creationDate: '' };
  constructor(private router: Router) {}
  add(){
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    const id = Date.now().toString();
    arr.push({ id, ...this.item });
    localStorage.setItem('inventory', JSON.stringify(arr));
    this.router.navigate(['/admin-dashboard']);
  }
  cancel(){ this.router.navigate(['/admin-dashboard']); }
}

