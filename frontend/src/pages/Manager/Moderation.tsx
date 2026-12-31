import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleCheck,
  faCircleExclamation,
  faClipboardCheck,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { PendingTrail } from "../../assets/Data";
import Modal from "../../components/Modal";
import trailsService from "../../services/trails.service";
import ToastModalContext from "../../store/toast-modal-context";
import { formatDate2 } from "../../utils/format";
import { getErrorMessage } from "../../utils/getErrorMessage";

const Moderation = () => {
  const { createToast } = useContext(ToastModalContext);
  const [trails, setTrails] = useState<PendingTrail[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [rejected, setRejected] = useState<PendingTrail | null>(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    trailsService
      .getPendingTrails()
      .then((response) => {
        setTrails(response.data.data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const decide = async (trail: PendingTrail, rejectionReason?: string) => {
    try {
      await trailsService.decidePublication(trail.id, rejectionReason);
      setTrails((prev) => prev.filter(({ id }) => id !== trail.id));
      setRejected(null);
      setReason("");
      createToast({
        message: rejectionReason
          ? "Zgłoszenie odrzucone"
          : "Trasa jest już publiczna",
        icon: faCircleCheck,
        type: "primary",
        timeout: 5000,
      });
    } catch (error) {
      createToast({
        message: getErrorMessage(error, "Nie udało się zapisać decyzji"),
        icon: faCircleExclamation,
        type: "danger",
        timeout: 5000,
      });
    }
  };

  const emptyMessage = {
    loading: "Ładowanie zgłoszeń...",
    error: "Nie udało się pobrać zgłoszeń.",
    ready: "Żadna trasa nie czeka na zatwierdzenie.",
  }[status];

  return (
    <div className="flex flex-col max-w-6xl w-full mx-auto mt-6 gap-y-3">
      <div className="w-full bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 mb-3 shadow-lg flex items-center gap-4">
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
          <FontAwesomeIcon
            icon={faClipboardCheck}
            className="text-xl text-white"
          />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Zgłoszone trasy</h1>
          <p className="text-gray-300 mt-1">
            Zatwierdzona trasa będzie widoczna dla wszystkich
          </p>
        </div>
      </div>

      {trails.length === 0 && (
        <p className="text-white/80 text-lg text-center bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-white/20">
          {emptyMessage}
        </p>
      )}

      {trails.map((trail) => (
        <div
          key={trail.id}
          className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-white/20 flex flex-wrap items-center gap-6"
        >
          <div className="flex-1 min-w-60">
            <h2 className="text-xl font-lora text-white font-semibold">
              {trail.name}
            </h2>
            <p className="text-sm text-gray-300 mt-1">
              {[
                trail.region,
                `${trail.length_km} km`,
                trail.difficulty,
                `autor: ${trail.author_name ?? "nieznany"}`,
                formatDate2(trail.submitted_at),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {trail.description && (
              <p className="text-white/80 mt-2">{trail.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link
              to={`/dashboard/moderation/${trail.id}`}
              className="bg-white/20 border border-white/30 text-white px-3 py-2 rounded-xl hover:bg-white/30 transition-all font-medium"
            >
              Szczegóły
            </Link>
            <button
              onClick={() => decide(trail)}
              className="cursor-pointer bg-white/20 border border-white/30 text-white px-3 py-2 rounded-xl hover:bg-green-500/20 hover:border-green-500/30 hover:text-green-300 transition-all font-medium"
            >
              <FontAwesomeIcon icon={faCheck} className="mr-2" />
              Zatwierdź
            </button>
            <button
              onClick={() => setRejected(trail)}
              className="cursor-pointer bg-white/20 border border-white/30 text-white px-3 py-2 rounded-xl hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-300 transition-all font-medium"
            >
              <FontAwesomeIcon icon={faXmark} className="mr-2" />
              Odrzuć
            </button>
          </div>
        </div>
      ))}

      <Modal isOpen={rejected !== null} onClose={() => setRejected(null)}>
        <h2 className="text-white text-2xl font-semibold text-center">
          Odrzucić trasę „{rejected?.name}”?
        </h2>
        <label htmlFor="rejection-reason" className="text-white/70 w-full mt-4">
          Powód (zobaczy go autor)
        </label>
        <textarea
          id="rejection-reason"
          value={reason}
          maxLength={500}
          onChange={(event) => setReason(event.target.value)}
          className="w-full h-28 rounded-lg bg-white/10 border border-white/20 text-white p-3"
        />
        <div className="flex w-full gap-3 mt-4">
          <button
            onClick={() => setRejected(null)}
            className="w-full px-4 py-1 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
          >
            Anuluj
          </button>
          <button
            disabled={!reason.trim()}
            onClick={() => rejected && decide(rejected, reason.trim())}
            className="w-full px-4 py-1 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Odrzuć
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Moderation;
