
export interface NetworkResult {
  ip: string;
  cidr: number;
  mask: string;
  network: string;
  broadcast: string;
  firstUsable: string;
  lastUsable: string;
  totalHosts: number;
  usableHosts: number;
  wildcard: string;
  binaryIp: string;
  binaryMask: string;
  class: string;
}
