import { AlertProps } from "@/types";

interface LostPetAlertProps {
  alert: AlertProps | null;
  onView: () => void;
}

export default function LostPetAlert({ alert, onView }: LostPetAlertProps) {
  if (!alert) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-destructive text-white py-3 px-4 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <i className="ri-error-warning-line text-xl mr-2"></i>
          <div>
            <h4 className="font-heading font-bold text-sm">¡Alerta de mascota perdida!</h4>
            <p className="text-xs">{alert.petType} perdido a {alert.distance}km de ti</p>
          </div>
        </div>
        <button 
          className="bg-white text-destructive text-xs px-3 py-1 rounded-full font-semibold"
          onClick={onView}
        >
          Ver
        </button>
      </div>
    </div>
  );
}
