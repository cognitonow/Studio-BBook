
import {httpsCallable, getFunctions, Functions} from 'firebase/functions';
import {Service, Booking} from './types';
import { getApp } from 'firebase/app';

const getFunctionsInstance = (): Functions | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const app = getApp();
    return getFunctions(app);
  } catch (e) {
    console.error("Firebase app not initialized on the client.", e);
    return null;
  }
};

/**
 * Fetches all services from the database.
 */
export async function getServices(): Promise<Service[]> {
  const functions = getFunctionsInstance();
  if (!functions) {
    console.error("Cannot fetch services: Firebase Functions not available.");
    return [];
  }
  const getServicesCallable = httpsCallable(functions, 'getServices');
  const result = await getServicesCallable();
  return result.data as Service[];
}

/**
 * Adds a new service to the database.
 */
export async function addService(service: Omit<Service, 'id'>): Promise<void> {
  const functions = getFunctionsInstance();
  if (!functions) {
    console.error("Cannot add service: Firebase Functions not available.");
    return;
  }
  const addServiceCallable = httpsCallable(functions, 'addService');
  await addServiceCallable(service);
}

/**
 * Fetches services by their IDs.
 */
export async function getServicesByIds(serviceIds: string[]): Promise<Service[]> {
  const functions = getFunctionsInstance();
  if (!functions) {
    console.error("Cannot fetch services by IDs: Firebase Functions not available.");
    return [];
  }
  const getServicesByIdsCallable = httpsCallable(functions, 'getServicesByIds');
  const result = await getServicesByIdsCallable({serviceIds});
  return result.data as Service[];
}

/**
 * Fetches the client history by name.
 */
export async function getClientHistoryByName(name: string): Promise<Booking[]> {
  const functions = getFunctionsInstance();
  if (!functions) {
    console.error("Cannot fetch client history: Firebase Functions not available.");
    return [];
  }
  const getClientHistoryByNameCallable = httpsCallable(functions, 'getClientHistoryByName');
  const result = await getClientHistoryByNameCallable({name});
  return result.data as Booking[];
}

/**
 * Fetches a booking by its ID.
 */
export async function getBookingById(bookingId: string): Promise<Booking> {
  const functions = getFunctionsInstance();
  if (!functions) {
    throw new Error("Cannot fetch booking by ID: Firebase Functions not available.");
  }
  const getBookingByIdCallable = httpsCallable(functions, 'getBookingById');
  const result = await getBookingByIdCallable({bookingId});
  return result.data as Booking;
}
