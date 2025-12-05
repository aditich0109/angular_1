
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { AdminComponent } from './admin/admin.component';
import { UserDashboard } from './user-dashboard/user-dashboard.component';
import { ViewerDashboard } from './viewer-dashboard/viewer-dashboard.component';
import { InventoryAddComponent } from './admin/inventory-add.component';
import { InventoryEditComponent } from './admin/inventory-edit.component';
import { InventoryDeleteComponent } from './admin/inventory-delete.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'admin-dashboard', component: AdminComponent },
  { path: 'admin/inventory/new', component: InventoryAddComponent },
  { path: 'admin/inventory/:id/edit', component: InventoryEditComponent },
  { path: 'admin/inventory/:id/delete', component: InventoryDeleteComponent },
  { path: 'user-dashboard', component: UserDashboard },
  { path: 'viewer-dashboard', component: ViewerDashboard },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
