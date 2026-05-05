import { Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';

export const routes: Routes = [
    { path: 'login', loadComponent: ()=> import('./auth/login/login.component').then((m)=>m.LoginComponent)},
    { path: 'register', loadComponent: ()=> import('./auth/register/register.component').then((m)=>m.RegisterComponent)},
    { path: 'change-password', loadComponent: ()=> import('./auth/change-password/change-password.component').then((m)=>m.ChangePasswordComponent)},
    { path: 'forgot-password', loadComponent: ()=> import('./auth/forgot-password/forgot-password.component').then((m)=>m.ForgotPasswordComponent)},
    { path: 'reset-password', loadComponent: ()=> import('./auth/reset-password/reset-password.component').then((m)=>m.ResetPasswordComponent)},
    { path: 'verify', loadComponent:()=>import('./auth/otp-verify/otp-verify.component').then((m)=>m.OtpVerifyComponent)},
    { path: '', loadComponent:()=>import('./home/home-page/home-page.component').then((m)=>m.HomePageComponent)},
    { path: 'admin-dashboard',loadComponent:()=>import('./dashboard/admin-dashboard/admin-dashboard.component').then((m)=>m.AdminDashboardComponent)},
    { path: 'create-product',loadComponent:()=>import('./products/create-product/create-product.component').then((m)=>m.CreateProductComponent),canActivate: [AuthGuard]},
    { path: 'details',loadComponent:()=>import('./products/all-products-details/all-products-details.component').then((m)=>m.AllProductsDetailsComponent),canActivate: [AuthGuard]},
    { path: 'update-product/:id',loadComponent:()=>import('./products/update-products/update-products.component').then((m)=>m.UpdateProductsComponent),canActivate: [AuthGuard]},
    { path: 'all-products',loadComponent:()=>import('./products/all-products/all-products.component').then((m)=>m.AllProductsComponent)},
    { path: 'product/:id', loadComponent: () => import('./products/get-product/get-product.component').then(m => m.GetProductComponent)},
    { path: 'customer-dashboard',loadComponent:()=>import('./dashboard/customer-dashboard/customer-dashboard.component').then((m)=>m.CustomerDashboardComponent)},
    { path: 'cart',loadComponent:()=>import('./cart/cart.component').then((m)=>m.CartComponent)},
    { path:'orders-list',loadComponent:()=>import('./orders/orders-list/orders-list.component').then((m)=>m.OrdersListComponent),canActivate: [AuthGuard]},
    { path: 'chart',loadComponent:()=>import('./chart/chart.component').then((m)=>m.ChartComponent),canActivate: [AuthGuard]},
    { path: 'order-track/:id',loadComponent:()=>import('./orders/order-tracker/order-tracker.component').then((m)=>m.OrderTrackerComponent),canActivate: [AuthGuard]},
    { path: 'user-list',loadComponent:()=>import('./auth/userlist/userlist.component').then((m)=>m.UserlistComponent),canActivate: [AuthGuard]}

];
