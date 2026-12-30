/* ============================================================================
 * FILE: frontend-website/src/shared-components/BloodGroupDropdown.jsx
 * WHAT THIS FILE DOES: Reusable dropdown menu with blood groups (A+, A-, B+, B-, AB+, AB-, O+, O-).
 * CONNECTED TO: RegisterPage.jsx and UserProfilePage.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Dropdown label or option list.
 * ============================================================================ */

// components/BloodGroupSelect.jsx - optional blood group dropdown
import FormField from "./FormInputField";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const BloodGroupSelect = ({ value, onChange }) => (
  <FormField label="Blood group" optional as="select" name="bloodGroup" value={value} onChange={onChange}>
    <option value="">Not provided</option>
    {BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}
  </FormField>
);

export default BloodGroupSelect;
