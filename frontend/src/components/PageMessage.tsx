interface PageMessageProps {
  children: React.ReactNode;
}

const PageMessage = ({ children }: PageMessageProps) => (
  <div
    role="status"
    className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center text-white text-lg px-4"
  >
    {children}
  </div>
);

export default PageMessage;
