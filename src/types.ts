/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Station {
  id: string;
  name: string;
  capacity: number;
}

export interface Batch {
  id: string;
  name: string;
  stations: Station[];
  isActive: boolean;
  startDate: string;
  endDate: string;
}

export interface Registration {
  id: string;
  batchId: string;
  stationId: string;
  studentName: string;
  nickname: string;
  university: string;
  major: string;
  email: string;
  phone: string;
  registeredAt: string;
}
