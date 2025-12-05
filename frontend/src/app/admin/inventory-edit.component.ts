import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inventory-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page-wrap">
    <header class="app-topbar">
      <div class="brand"><div class="logo">A</div><div><strong>MyApp - Edit Server</strong></div></div>
      <div class="actions"><button class="logout-btn" (click)="cancel()">Back</button></div>
    </header>

    <div class="card">
      <h2>Edit Server</h2>
      <form *ngIf="item" (ngSubmit)="save()">
        <label>Server ID</label>
        <input [(ngModel)]="item.serverId" name="serverId" required />
        <label>Server Name</label>
        <input [(ngModel)]="item.serverName" name="serverName" required />
        <label>OS Version</label>
        <input [(ngModel)]="item.osVersion" name="osVersion" required />
        <label>Status</label>
        <select [(ngModel)]="item.status" name="status" required>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <label>Creation Date</label>
        <input type="date" [(ngModel)]="item.creationDate" name="creationDate" required />
        <button class="btn" type="submit">Save</button>
      </form>
      <div *ngIf="!item">Server not found</div>
    </div>
  </div>
  `,
  styles: [`.card{background:var(--card-bg); padding:1rem; border-radius:10px; box-shadow:0 6px 18px rgba(0,0,0,0.06)} .card h2{margin-top:0} .card input,.card select{width:100%;padding:8px;margin:8px 0;border-radius:6px;border:1px solid rgba(0,0,0,0.06)}`]
})
export class InventoryEditComponent {
  item: any = null;
  id: string | null = null;
  constructor(private router: Router, private route: ActivatedRoute){
    this.id = this.route.snapshot.paramMap.get('id');
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    if(this.id){
      this.item = arr.find((i:any)=> i.id === this.id) || null;
    }
  }
  save(){
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    const idx = arr.findIndex((i:any)=> i.id === this.id);
    if(idx>=0){ arr[idx] = this.item; localStorage.setItem('inventory', JSON.stringify(arr)); }
    this.router.navigate(['/admin-dashboard']);
  }
  cancel(){ this.router.navigate(['/admin-dashboard']); }
}
