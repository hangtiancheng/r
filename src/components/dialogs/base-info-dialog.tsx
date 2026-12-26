import { RequiredIndicator } from "@/components/controls/required-indicator";
import { MonthPicker } from "@/components/controls/month-picker";
import { OptionsSelect } from "@/components/controls/options-select";
import { SwitchField } from "@/components/controls/switch-field";
import { ModuleDialog } from "@/components/dialogs/module-dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DEGREES, GENDERS } from "@/lib/format";
import type { BaseInfo, BirthDisplay, Gender } from "@/lib/types";
import { issueFor, type ValidationReport } from "@/lib/validation";

export interface BaseInfoDialogProps {
  onConfirm: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  base: BaseInfo;
  onChange: (patch: Partial<BaseInfo>) => void;
  report: ValidationReport;
}

const BIRTH_DISPLAYS: { value: BirthDisplay; label: string }[] = [
  { value: "age", label: "Age" },
  { value: "month", label: "Birth month" },
];

export function BaseInfoDialog({
  onConfirm,
  open,
  onOpenChange,
  base,
  onChange,
  report,
}: BaseInfoDialogProps) {
  const today = new Date();
  const nameError = issueFor(report, "base:name");
  const birthError = issueFor(report, "base:birth");
  const workError = issueFor(report, "base:workStart");
  const telError = issueFor(report, "base:tel");
  const emailError = issueFor(report, "base:email");
  return (
    <ModuleDialog
      onConfirm={onConfirm}
      open={open}
      onOpenChange={onOpenChange}
      title="Personal details"
    >
      <FieldGroup className="gap-3 sm:grid sm:grid-cols-2">
        <Field data-invalid={!!nameError}>
          <FieldLabel htmlFor="base-name">
            Full name <RequiredIndicator />
          </FieldLabel>
          <Input
            id="base-name"
            value={base.name}
            placeholder="Enter your full name"
            aria-invalid={!!nameError}
            onChange={(e) => onChange({ name: e.target.value })}
          />
          <FieldError>{nameError}</FieldError>
        </Field>
        <Field>
          <FieldLabel>Gender</FieldLabel>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Gender"
            className="w-full"
            value={base.gender ? [base.gender] : []}
            onValueChange={(value) => {
              const gender = value[value.length - 1];
              if (gender) onChange({ gender: gender as Gender });
            }}
          >
            {GENDERS.map(({ value: gender, label }) => (
              <ToggleGroupItem key={gender} value={gender} className="flex-1">
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
        <Field data-invalid={!!birthError}>
          <FieldLabel>
            Birth month <RequiredIndicator />
          </FieldLabel>
          <MonthPicker
            aria-label="Choose birth month"
            value={base.birth}
            maxDate={today}
            onChange={(birth) => onChange({ birth })}
            className="w-full"
          />
          <FieldError>{birthError}</FieldError>
        </Field>
        <Field>
          <FieldLabel>Show on resume</FieldLabel>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Show on resume"
            className="w-full"
            value={[base.birthDisplay]}
            onValueChange={(value) => {
              const display = value[value.length - 1];
              if (display) onChange({ birthDisplay: display as BirthDisplay });
            }}
          >
            {BIRTH_DISPLAYS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="flex-1"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
        <Field>
          <FieldLabel>First month of employment</FieldLabel>
          <MonthPicker
            aria-label="First month of employment"
            aria-invalid={!!workError}
            value={base.workStart}
            maxDate={today}
            onChange={(workStart) => onChange({ workStart })}
            className="w-full"
          />
          <FieldError>{workError}</FieldError>
        </Field>
        <SwitchField
          label="Recent graduate"
          checked={base.freshGraduate}
          onChange={(freshGraduate) => onChange({ freshGraduate })}
        />
        <Field data-invalid={!!telError}>
          <FieldLabel htmlFor="base-tel">
            Mobile number <RequiredIndicator />
          </FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>+86</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id="base-tel"
              inputMode="tel"
              value={base.tel}
              placeholder="11-digit mobile number"
              aria-invalid={!!telError}
              onChange={(e) => onChange({ tel: e.target.value })}
            />
          </InputGroup>
          <FieldError>{telError}</FieldError>
        </Field>
        <Field data-invalid={!!emailError}>
          <FieldLabel htmlFor="base-email">
            Email <RequiredIndicator />
          </FieldLabel>
          <Input
            id="base-email"
            type="email"
            value={base.email}
            placeholder="you@example.com"
            aria-invalid={!!emailError}
            onChange={(e) => onChange({ email: e.target.value })}
          />
          <FieldError>{emailError}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="base-hometown">Hometown</FieldLabel>
          <Input
            id="base-hometown"
            value={base.hometown}
            placeholder="Enter your hometown"
            onChange={(e) => onChange({ hometown: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="base-location">Location</FieldLabel>
          <Input
            id="base-location"
            value={base.location}
            placeholder="Enter your current location"
            onChange={(e) => onChange({ location: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>Highest degree</FieldLabel>
          <OptionsSelect
            label="Highest degree"
            value={base.degree}
            options={DEGREES}
            onChange={(degree) => onChange({ degree })}
            placeholder="Select"
          />
        </Field>
      </FieldGroup>
    </ModuleDialog>
  );
}
