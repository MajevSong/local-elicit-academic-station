
import Dexie from 'dexie';
import type { Table } from 'dexie';
import { Paper } from '../types';

/**
 * AcademicStationDB handles local persistence of papers using Dexie.
 * We use an interface and a type-casted instance to avoid inheritance issues in some environments.
 */
export interface IAcademicStationDB extends Dexie {
  papers: Table<Paper>;
}

// Fix: Perform versioning on the base Dexie instance before casting to IAcademicStationDB.
// This ensures that the 'version' method, which exists on the Dexie base class, is correctly 
// identified by the TypeScript compiler during initialization.
const dbInstance = new Dexie('AcademicStationDB');

// Explicit schema definition on the base Dexie instance.
dbInstance.version(1).stores({
  papers: 'id, doi, title, year, citations, source'
});

// Export the instance casted to the extended interface containing the 'papers' table definition.
export const db = dbInstance as IAcademicStationDB;
