import { useDonation } from '../contexts/DonationContext';

export default function DonationButton() {
    const { DONATION_URL } = useDonation();

    const handleClick = () => {
        window.open(DONATION_URL, '_blank');
    };

    return (
        <div className="relative flex flex-col items-center">
            <button
                onClick={handleClick}
                className="peer p-1.5 sm:p-2 rounded-full transition-all hover:bg-white/5 flex-shrink-0 relative donation-btn"
                style={{
                    color: 'var(--color-primary)',
                }}
                aria-label="Support Development"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    stroke="none"
                    className="donation-heart"
                >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
            </button>

            {/* Tooltip */}
            <div
                className="absolute bottom-full mb-3 px-2 py-1 bg-black/80 text-white text-[10px] font-medium rounded opacity-0 peer-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[100] backdrop-blur-sm shadow-xl"
                style={{ transform: 'translateX(-0%)' }}
            >
                Support Development
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-black/80" />
            </div>

            <style>{`
        .donation-btn {
          animation: donationGlow 3s ease-in-out infinite;
        }
        .donation-heart {
          animation: heartbeat 1.5s ease-in-out infinite;
        }
        @keyframes heartbeat {
          0%, 100% {
            transform: scale(1);
          }
          10% {
            transform: scale(1.15);
          }
          20% {
            transform: scale(1);
          }
          30% {
            transform: scale(1.1);
          }
          40% {
            transform: scale(1);
          }
        }
        @keyframes donationGlow {
          0%, 100% {
            filter: drop-shadow(0 0 0 transparent);
          }
          50% {
            filter: drop-shadow(0 0 8px var(--color-primary));
          }
        }
      `}</style>
        </div>
    );
}
