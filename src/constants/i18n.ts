import type { Language } from '@/types';

export const DICTIONARY: Record<
  Language,
  {
    nav: {
      dashboard: string;
      privateSpace: string;
      ourWedding: string;
      budget: string;
      vendors: string;
      tasks: string;
      aiLab: string;
      settings: string;
    };
    inference: {
      localTitle: string;
      localDesc: string;
      cloudTitle: string;
      cloudDesc: string;
      hybridTitle: string;
      hybridDesc: string;
    };
    common: {
      loading: string;
      save: string;
      cancel: string;
      delete: string;
      edit: string;
      add: string;
      demoBadge: string;
      offlineBadge: string;
      onlineBadge: string;
      signOut: string;
    };
  }
> = {
  en: {
    nav: {
      dashboard: 'Dashboard',
      privateSpace: 'My Private Space',
      ourWedding: 'Our Wedding',
      budget: 'Budget',
      vendors: 'Vendors',
      tasks: 'Tasks',
      aiLab: 'Hybrid AI Lab',
      settings: 'Settings',
    },
    inference: {
      localTitle: 'LOCAL AI',
      localDesc: 'Processed on this device',
      cloudTitle: 'CLOUD AI',
      cloudDesc: 'Processed using cloud AI',
      hybridTitle: 'HYBRID',
      hybridDesc: 'Using the best available inference route',
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      demoBadge: 'Sample Demo Data',
      offlineBadge: 'Offline',
      onlineBadge: 'Online',
      signOut: 'Sign Out',
    },
  },
  id: {
    nav: {
      dashboard: 'Beranda',
      privateSpace: 'Ruang Pribadi',
      ourWedding: 'Pernikahan Kami',
      budget: 'Anggaran',
      vendors: 'Vendor',
      tasks: 'Tugas',
      aiLab: 'Lab AI Hibrida',
      settings: 'Pengaturan',
    },
    inference: {
      localTitle: 'AI LOKAL',
      localDesc: 'Diproses di perangkat ini',
      cloudTitle: 'AI CLOUD',
      cloudDesc: 'Diproses menggunakan AI cloud',
      hybridTitle: 'HIBRIDA',
      hybridDesc: 'Menggunakan rute inferensi terbaik yang tersedia',
    },
    common: {
      loading: 'Memuat...',
      save: 'Simpan',
      cancel: 'Batal',
      delete: 'Hapus',
      edit: 'Ubah',
      add: 'Tambah',
      demoBadge: 'Data Contoh Demo',
      offlineBadge: 'Luring',
      onlineBadge: 'Daring',
      signOut: 'Keluar',
    },
  },
};
