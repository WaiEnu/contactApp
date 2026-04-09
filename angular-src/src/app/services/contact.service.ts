import { Injectable } from '@angular/core';
import { ContactX } from 'cordova-plugin-contacts-x';

declare var window: any;

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  constructor() {}

  init(): Promise<ContactX[]> {
    return this.getPermission(() => this.getContacts());
  }

  find(filter:string): Promise<ContactX[]> {
    return this.getPermission(() => this.getContacts());
  }

  save(contact: ContactX): Promise<void> {
    return this.getPermission(() => this.saveContacts(contact));
  }

  delete(contactId: string): Promise<void> {
    return this.getPermission(() => this.deleteContact(contactId));
  }

  private getPermission(func:()=>any): Promise<any> {
    return new Promise((resolve, reject) => {
      // プラグイン読み込み待機（最大5秒）
      const checkPlugin = (attempts: number) => {
        console.log('Checking ContactsX plugin... Attempt:', attempts);
        if (window.ContactsX) {
          window.ContactsX.requestPermission(function(permission: { read: any; write: any; }) {
            if (!permission.read) {
              reject('連絡先のパーミッションがありません');
            } else {
              resolve(func());
            }
          }, function(error: any) {
            console.error('Permission error:', error);
            reject(error);
          });
        } else if (attempts < 50) {
          setTimeout(() => checkPlugin(attempts + 1), 100);
        } else {
          reject('ContactsX plugin is not available. Installation required: cordova plugin add cordova-plugin-contacts-x');
        }
      };
      checkPlugin(0);
    });
  }

  private getContacts(): Promise<ContactX[]> {
    return new Promise((resolve, reject) => {
      window.ContactsX.find(function(contacts: any[]) {
        const mappedContacts = contacts.map((contact: any) => ({
          id: contact.id,
          firstName: contact.firstName || '',
          familyName: contact.familyName || '',
          phoneNumbers: (contact.phoneNumbers || []).map((pn: any) => pn.value)
        }));
        resolve(mappedContacts);
      }, function(error: any) {
        console.error('Error fetching contacts:', error);
        reject(error);
      }, {
        fields: {
          phoneNumbers: true,
          firstName: true,
          familyName: true
        }
      });
    });
  }

  private saveContacts(contact: ContactX): Promise<void> {
    return new Promise((resolve, reject) => {
      window.ContactsX.save(
        {
          firstName: contact.firstName,
          familyName: contact.familyName,
          phoneNumbers: contact.phoneNumbers?.map(pn => ({ type: pn.type, value: pn.value })) || []
        },
        function(success: any) {
          console.log('Contact saved:', success);
          resolve();
        },
        function(error: any) {
          console.error('Error saving contacts:', error);
          reject(error);
        }
      );
    });
  }

  private deleteContact(contactId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      window.ContactsX.delete(contactId,
        function() {
          console.log('successfully deleted contact with id:', contactId);
          resolve();
        },
        function(error: any) {
          console.error('Error deleting contact:', error);
          reject(error);
        }
      );
    });
  }

}
