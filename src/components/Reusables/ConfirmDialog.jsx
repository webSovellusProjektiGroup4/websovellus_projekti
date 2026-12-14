import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next'

function ConfirmDialog({ open, onClose, onConfirm, title, message }) 
 {
    const { t } = useTranslation()
    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{message}</DialogContentText>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="primary">
                    {t('common.cancel')}
                </Button>
                <Button onClick={onConfirm} color="error">
                    {t('common.confirm')}
                </Button>
                </DialogActions>
            </Dialog>
    );
 }

 export default ConfirmDialog