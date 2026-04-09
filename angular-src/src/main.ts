import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';

const bootstrap = () => {
  bootstrapApplication(AppComponent).then(appRef => {
  }).catch(err => console.error(err));
};

if (typeof (window as any).cordova !== 'undefined') {
  document.addEventListener('deviceready', bootstrap, false);
} else {
  bootstrap();
}