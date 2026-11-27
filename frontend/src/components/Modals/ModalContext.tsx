import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export type ModalType = 'registration' | 'create tournament' | 'create application' | 'add player' | 'fill match' | 'add roaster' | 'add match protocol' | null;

export interface MatchModalData {
  matchId: number;
  firstTeamName: string;
  secondTeamName: string;
  onSuccess?: () => void; 
}

export interface RoasterModalData {
  teamId: number;
  onSuccess?: () => void;
}

interface ModalContextType {
  openModal: (modalType: ModalType, data?: MatchModalData | RoasterModalData) => void;
  closeModal: () => void;
  activeModal: ModalType;
  modalData: MatchModalData | RoasterModalData | null;
  isModalOpen: boolean;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [modalData, setModalData] = useState<MatchModalData | RoasterModalData | null>(null);

  const openModal = (modalType: ModalType, data?: MatchModalData | RoasterModalData) => {
    setActiveModal(modalType);
    setModalData(data || null);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalData(null);
  };

  const isModalOpen = activeModal !== null;

  return (
    <ModalContext.Provider value={{ activeModal, modalData, openModal, closeModal, isModalOpen }}>
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) throw new Error('useModal must be used within ModalProvider');
  return context;
}