import { Routes } from '@angular/router';
import { TodoList } from './components/todo-list/todo-list';
import { TodoReactiveForm } from './components/todo-reactive-form/todo-reactive-form';

export const routes: Routes = [
  { path: '', redirectTo: 'todos', pathMatch: 'full' },
  { path: 'todos', component: TodoList, title: 'My Todo List' },
  // "New": the list with the new-task modal open (the form is a child of todo-list)
  { path: 'todos/new', component: TodoList, data: { openNew: true }, title: 'New task' },
  { path: 'login', component: TodoReactiveForm, title: 'Sign in' },
  { path: '**', redirectTo: 'todos' },
];
