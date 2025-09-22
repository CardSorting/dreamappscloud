export default function AdminSetupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // This layout doesn't require authentication
  // It's specifically for the setup process
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  )
}
