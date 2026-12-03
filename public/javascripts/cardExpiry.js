const monthSelect = document.getElementById('expiryMonth');
const yearSelect = document.getElementById('expiryYear');

function updateMonths() {
    const now = new Date();
    for (const option of monthSelect.options) {
        option.disabled = Boolean(option.value) &&
            Number(yearSelect.value) === now.getFullYear() &&
            Number(option.value) < now.getMonth() + 1;
    }
    if (monthSelect.selectedOptions[0]?.disabled) monthSelect.value = '';
}

yearSelect.addEventListener('change', updateMonths);
updateMonths();
