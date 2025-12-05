import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-inventory-delete',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="page-wrap">
    <header class="app-topbar">
      <div class="brand"><div class="logo">A</div><div><strong>MyApp - Delete Server</strong></div></div>
      <div class="actions"><button class="logout-btn" (click)="cancel()">Back</button></div>
    </header>

    <div class="card">
      <h2>Delete Server</h2>
      <div *ngIf="item">
        <p>Are you sure you want to delete <strong>{{ item.serverName }}</strong>?</p>
        <p style="font-size:0.9rem;color:rgba(6,32,43,0.6)">Server ID: {{ item.serverId }}</p>
        <button class="btn" (click)="confirmDelete()">Yes, delete</button>
        <button class="logout-btn" (click)="cancel()">Cancel</button>
      </div>
      <div *ngIf="!item">Server not found</div>
    </div>
  </div>
  `,
  styles: [`.card{background:var(--card-bg); padding:1rem; border-radius:10px; box-shadow:0 6px 18px rgba(0,0,0,0.06)} .card h2{margin-top:0}`]
})
export class InventoryDeleteComponent {
  item: any = null;
  id: string | null = null;
  constructor(private router: Router, private route: ActivatedRoute){
    this.id = this.route.snapshot.paramMap.get('id');
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    if(this.id){ this.item = arr.find((i:any)=> i.id === this.id) || null; }
  }
  confirmDelete(){
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    const filtered = arr.filter((i:any)=> i.id !== this.id);
    localStorage.setItem('inventory', JSON.stringify(filtered));
    this.router.navigate(['/admin-dashboard']);
  }
  cancel(){ this.router.navigate(['/admin-dashboard']); }
}
