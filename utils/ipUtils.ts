
export const ipToInt = (ip: string): number => {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
};

export const intToIp = (int: number): string => {
  return [
    (int >>> 24) & 0xff,
    (int >>> 16) & 0xff,
    (int >>> 8) & 0xff,
    int & 0xff
  ].join('.');
};

export const getMaskFromCidr = (cidr: number): number => {
  return (-1 << (32 - cidr)) >>> 0;
};

export const getCidrFromMask = (mask: string): number => {
  const maskInt = ipToInt(mask);
  return maskInt.toString(2).split('1').length - 1;
};

export const toBinary = (int: number): string => {
  return (int >>> 0).toString(2).padStart(32, '0').match(/.{8}/g)?.join('.') || '';
};

export const isValidIp = (ip: string): boolean => {
  const regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return regex.test(ip);
};

export const getNetworkClass = (firstOctet: number): string => {
  if (firstOctet >= 1 && firstOctet <= 126) return 'A';
  if (firstOctet >= 128 && firstOctet <= 191) return 'B';
  if (firstOctet >= 192 && firstOctet <= 223) return 'C';
  if (firstOctet >= 224 && firstOctet <= 239) return 'D (Multicast)';
  if (firstOctet >= 240 && firstOctet <= 255) return 'E (Experimental)';
  return 'Unknown';
};
