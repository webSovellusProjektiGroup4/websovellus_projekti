import { Box, Rating } from '@mui/material'

//vanhempi päättää mistä arvo tulee ja minne se tallennetaan
function StarRating({ value, onChange, readOnly = false, size = 'medium' }) {

  const handleChange = (event, newValue) => {
    // MUI antaa null, jos valittua tähteä klikataan uudestaan
    if (newValue !== null && onChange) {
      onChange(newValue)
    }
  }

  return (
    <Box
      component="span"
      onClick={(event) => event.stopPropagation()}
      sx={{ display: 'inline-flex' }}
    >
      <Rating
        value={value ?? null}
        onChange={handleChange}
        readOnly={readOnly}
        size={size}
        max={5}
        precision={readOnly ? 0.1 : 1}
        sx={{ '& .MuiRating-iconFilled': { color: 'primary.main' } }}
      />
    </Box>
  )
}

export default StarRating
