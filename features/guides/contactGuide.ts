import { Linking } from 'react-native';

/** Digits only (`+238 991 23 45` → `2389912345`): what wa.me and tel: links need. */
export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function openWhatsApp(phone: string): Promise<void> {
  return Linking.openURL(`https://wa.me/${phoneDigits(phone)}`);
}

export function callGuide(phone: string): Promise<void> {
  return Linking.openURL(`tel:+${phoneDigits(phone)}`);
}
