import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { TodoList } from './components/todo-list/todo-list';
import { TodoReactiveForm } from './components/todo-reactive-form/todo-reactive-form';

export const routes: Routes = [
  { path: '', redirectTo: 'todos', pathMatch: 'full' },
  { path: 'todos', component: TodoList, canActivate: [authGuard], title: 'My Todo List' },
  // "New": the list with the new-task modal open (the form is a child of todo-list)
  { path: 'todos/new', component: TodoList, canActivate: [authGuard], data: { openNew: true }, title: 'New task' },
  { path: 'login', component: TodoReactiveForm, title: 'Sign in' },
  { path: '**', redirectTo: 'todos' },
];
