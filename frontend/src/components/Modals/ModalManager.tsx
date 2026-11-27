import { useModal, type MatchModalData, type RoasterModalData } from './ModalContext';
import { RegistrationModal } from './RegistrationModal/RegistrationModal';
import { CreateTournamentModal } from './CreateTournament/CreateTournamentModal';
import { CreateApplicationModal } from './CreateApplication/CreateApplicationModal';
import { AddPlayerModal } from './AddPlayer/AddPlayerModal';
import { FillMatchModal } from './FillMatch/FillMatchModal';
import { AddRoasterModal } from './AddRoaster/AddRoasterModal';
import { AddMatchProtocol } from './AddMatchProtocol/AddMatchProtocol'; // поправьте путь при необходимости

export function ModalsManager() {
    const { activeModal, closeModal, modalData } = useModal();

    return (
        <>
            <RegistrationModal
                isOpen={activeModal === 'registration'}
                onClose={closeModal}
            />
            <CreateTournamentModal
                isOpen={activeModal === 'create tournament'}
                onClose={closeModal}
            />
            <CreateApplicationModal
                isOpen={activeModal === 'create application'}
                onClose={closeModal}
            />
            <AddPlayerModal
                isOpen={activeModal === 'add player'}
                onClose={closeModal}
                teamId={(modalData as RoasterModalData)?.teamId}
                onSuccess={(modalData as RoasterModalData)?.onSuccess}
            />
            {activeModal === 'fill match' && modalData && (
                <FillMatchModal
                    isOpen={true}
                    onClose={closeModal}
                    matchId={(modalData as MatchModalData).matchId}
                    firstTeamName={(modalData as MatchModalData).firstTeamName}
                    secondTeamName={(modalData as MatchModalData).secondTeamName}
                    onSuccess={(modalData as MatchModalData).onSuccess}
                />
            )}
            {activeModal === 'add roaster' && (
                <AddRoasterModal
                    isOpen={true}
                    onClose={closeModal}
                    teamId={(modalData as RoasterModalData)?.teamId}
                    onSuccess={(modalData as RoasterModalData)?.onSuccess}
                />
            )}
            {activeModal === 'add match protocol' && modalData && (
                <AddMatchProtocol
                    isOpen={true}
                    onClose={closeModal}
                    matchId={(modalData as MatchModalData).matchId}
                    firstTeamName={(modalData as MatchModalData).firstTeamName}
                    secondTeamName={(modalData as MatchModalData).secondTeamName}
                    onSuccess={(modalData as MatchModalData).onSuccess}
                />
            )}
        </>
    );
}