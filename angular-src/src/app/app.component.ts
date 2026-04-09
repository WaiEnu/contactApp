import { CommonModule } from '@angular/common';
import { Component, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ContactService } from './services/contact.service';
import { CalendarService } from './services/calender.service';
import { FormsModule } from '@angular/forms';
import { ContactType, ContactX } from 'cordova-plugin-contacts-x';
import { NgZone } from '@angular/core';

interface ContactInput {
  firstName: string;
  familyName: string;
  phoneNumbers: string;
}

interface CalendarInput {
  title: string;
  date: string;
  description: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnDestroy {
  activeTab: 'contacts' | 'calendar' = 'contacts';

  activeContactDialog: 'save' | 'delete' | null = null;
  selectedContactId: string | null = null;
  contactLists: ContactX[] = [];
  newContact: ContactInput = {
    firstName: '',
    familyName: '',
    phoneNumbers: '',
  };

  activeCalendarDialog: 'save' | 'delete' | null = null;
  selectedCalendarId: string | null = null;
  calendarLists: CalendarInput[] = [];
  newCalendar: CalendarInput = {
    title: '',
    date: '',
    description: ''
  };
  
  constructor(private contactService: ContactService, private calendarService: CalendarService, private cdr: ChangeDetectorRef, private ngZone: NgZone) {
    console.log('AppComponent constructor called');
    document.addEventListener('deviceready', () => this.onDeviceReady(), false);
  }

  switchTab(tab: 'contacts' | 'calendar') {
    this.activeTab = tab;
    this.closeAllDialogs();
  }

  dialogContacts(action: 'save' | 'delete') {
    this.activeContactDialog = action;
  }

  dialogCalendar(action: 'save' | 'delete') {
    this.activeCalendarDialog = action;
  }

  closeAllDialogs() {
    this.activeContactDialog = null;
    this.activeCalendarDialog = null;
  }

  onDeviceReady() {
    console.log('Device is ready. Cordova APIs can be called.');
    this.getAll();
  }

  private getAll() {
    this.contactService.init().then(contacts => {
      this.contactLists = contacts;
      console.log('Contacts loaded:', contacts);
    }).catch(error => {
      console.error('Error loading contacts:', error);
      alert('連絡先の読み込みに失敗しました: ' + error);
    });
  }

  selectContact(value: string | null) {
    this.ngZone.run(() => {
      alert('selectContact called with:' + value);
      this.selectedContactId = value;
      this.cdr.detectChanges();
      alert('selectedContactId is now:'+ this.selectedContactId);
    });
  }

  saveContact() {
    if (this.newContact.firstName && this.newContact.familyName && this.newContact.phoneNumbers) {
      const contact: ContactX = {
        firstName: this.newContact.firstName,
        familyName: this.newContact.familyName,
        phoneNumbers: [{ type: 'mobile'as ContactType, value: this.newContact.phoneNumbers }]
      };
      this.contactService.save(contact).then(() => {
        this.newContact = {
          firstName: '',
          familyName: '',
          phoneNumbers: '',
        };
        this.getAll();
        this.closeAllDialogs();
      }).catch(error => {
        console.error('Error saving contact:', error);
        alert('連絡先の保存に失敗しました: ' + error);
      });
    } else {
      alert('全てのフィールドを入力してください。');
      return;
    }
  }

  deleteContact() {
    if (this.selectedContactId) {
      this.contactService.delete(this.selectedContactId).then(() => {
        this.getAll();
        this.closeAllDialogs();
      }).catch(error => {
        console.error('Error deleting contact:', error);
        alert('連絡先の削除に失敗しました: ' + error);
      });
    } else {
      alert('削除する連絡先が選択されていません。');
      return;
    }
  }

  saveCalendar() {
    return;
  }

  deleteCalendar() {
    return;
  }

  ngOnDestroy(): void {
    console.log('Destroying AppComponent.');
  }
}