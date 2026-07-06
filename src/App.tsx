import React from 'react';
import Header from './components/Header';
import { 
  AlertTriangle, 
  ArrowLeft,
  X,
  Volume2,
  VolumeX,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAppState } from './hooks/useAppState';
import DashboardView from './components/DashboardView';
import VentaView from './components/VentaView';
import ReportesView from './components/ReportesView';
import InventarioView from './components/InventarioView';
import ClientesView from './components/ClientesView';
import PendientesView from './components/PendientesView';
import ConfiguracionView from './components/ConfiguracionView';
import ReceiptModal from './components/ReceiptModal';
import ProductDetailModal from './components/ProductDetailModal';
import LoginView from './components/LoginView';
import CashOpenModal from './components/CashOpenModal';
import CashCloseModal from './components/CashCloseModal';

export default function App() {
  const state = useAppState();

  if (!state.currentUser) {
    return (
      <>
        {/* App-level system alerts even on Login screen */}
        {state.errorNotif && (
          <div className="fixed top-5 right-5 z-[9999] max-w-sm w-[calc(100vw-40px)] bg-[#fbfaf8] border border-brand-dorado/35 shadow-xl p-3.5 flex items-start gap-3 transition-all duration-300 animate-in fade-in slide-in-from-top-4">
            <div className="p-1 rounded-none bg-brand-vino/5 border border-brand-vino/20 text-brand-vino shrink-0">
              <AlertTriangle className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="flex-grow min-w-0">
              <h5 className="font-display font-bold text-[10px] uppercase text-brand-vino tracking-widest leading-none">Aviso del Sistema</h5>
              <p className="text-[11px] font-bold text-brand-oscuro mt-1.5 leading-relaxed font-sans">{state.errorNotif}</p>
            </div>
          </div>
        )}
        <LoginView onLogin={state.handleLogin} showError={state.showError} />
      </>
    );
  }

  const isFixedLayout = state.activeView === 'venta' || state.activeView === 'inventario' || state.activeView === 'reportes';

  return (
    <div className={`${isFixedLayout ? 'md:h-screen md:overflow-hidden min-h-screen' : 'min-h-screen'} ${state.activeView === 'dashboard' ? 'bg-[#0f111a] text-[#ece7e1]' : 'bg-[#ece7e1] text-[#1f1939]'} flex flex-col font-sans transition-colors duration-200 pb-2 relative`}>
      {/* Elegant, sober, fixed system notification that slides in and does not bounce */}
      {state.errorNotif && (
        <div className="fixed top-5 right-5 z-[9999] max-w-sm w-[calc(100vw-40px)] bg-[#fbfaf8] border border-brand-dorado/35 shadow-xl p-3.5 flex items-start gap-3 transition-all duration-300 animate-in fade-in slide-in-from-top-4">
          <div className="p-1 rounded-none bg-brand-vino/5 border border-brand-vino/20 text-brand-vino shrink-0">
            <AlertTriangle className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div className="flex-grow min-w-0">
            <h5 className="font-display font-bold text-[10px] uppercase text-brand-vino tracking-widest leading-none">Aviso del Sistema</h5>
            <p className="text-[11px] font-bold text-brand-oscuro mt-1.5 leading-relaxed font-sans">{state.errorNotif}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Elegant sound mute/unmute control */}
            <button
              type="button"
              onClick={() => {
                const nextMute = !state.isSoundMuted;
                state.setIsSoundMuted(nextMute);
                // If unmuting, play a small confirmation tone so they hear the "Sileo" tone
                if (!nextMute) {
                  setTimeout(() => {
                    // Temporarily bypass the state check for immediate feedback
                    try {
                      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                      if (!AudioContextClass) return;
                      const ctx = new AudioContextClass();
                      const osc = ctx.createOscillator();
                      const gain = ctx.createGain();
                      osc.type = 'sine';
                      osc.frequency.setValueAtTime(783.99, ctx.currentTime); // G5 note
                      gain.gain.setValueAtTime(0, ctx.currentTime);
                      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.02);
                      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
                      osc.connect(gain);
                      gain.connect(ctx.destination);
                      osc.start(ctx.currentTime);
                      osc.stop(ctx.currentTime + 0.22);
                    } catch (e) {}
                  }, 50);
                }
              }}
              className="text-brand-gris/60 hover:text-brand-vino cursor-pointer transition-colors p-1 flex items-center justify-center"
              title={state.isSoundMuted ? "Activar Sonido Sileo" : "Silenciar Notificaciones"}
            >
              {state.isSoundMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button 
              type="button" 
              onClick={() => state.setErrorNotif('')}
              className="text-brand-gris/60 hover:text-brand-vino cursor-pointer transition-colors shrink-0 p-1 flex items-center justify-center"
              title="Cerrar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header bar */}
      <Header 
        strictMode={state.strictMode} 
        setStrictMode={state.setStrictMode} 
        currentUser={state.currentUser || 'Cajero'} 
        handleLogout={() => {
          if (state.activeCashSession) {
            state.setShowCashCloseModal(true);
          } else {
            state.handleLogout();
          }
        }} 
      />

      {/* Full-width Compact Ambient Greeting Bar (Seamlessly attached to Header, absolutely no side margins/spaces) */}
      {state.activeView === 'dashboard' && (
        <div className="bg-brand-oscuro text-white border-b border-brand-dorado/20 py-1.5 px-3 sm:px-4">
          <div className="max-w-full mx-auto flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="bg-brand-dorado text-brand-vino text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                ADMINISTRACIÓN
              </span>
              <h2 className="text-sm sm:text-base font-display font-bold tracking-tight text-brand-dorado">
                ¡Hola, {state.currentUser}!
              </h2>
            </div>
            <div className="text-[9px] text-brand-gris uppercase tracking-wider font-mono hidden xs:block">
              Panel Principal • Bodegas Delicia
            </div>
          </div>
        </div>
      )}

      {/* Main container with dynamic width, padding and spacing */}
      <main className={`${
        state.activeView === 'venta' 
          ? 'max-w-full px-1.5 py-1 space-y-1.5 md:overflow-hidden md:flex md:flex-col' 
        : state.activeView === 'reportes'
          ? 'max-w-full px-2 py-1.5 space-y-1.5 md:overflow-hidden md:flex md:flex-col'
          : state.activeView === 'dashboard' 
          ? 'max-w-full px-2 py-2 space-y-3' 
          : 'max-w-full px-2 py-2.5 space-y-3'
      } flex-grow w-full`}>

        {/* Dynamic Navigation Module Title / Return Bar */}
        {state.activeView !== 'dashboard' && (
          <div className="bg-white border border-brand-dorado/20 shadow-xs flex flex-row gap-1.5 justify-between items-center p-1.5 rounded-none">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => state.setActiveView('dashboard')}
                className="flex items-center gap-1 text-brand-vino hover:text-brand-vino-vivo font-black text-[10px] uppercase tracking-wider bg-brand-dorado/15 hover:bg-brand-dorado/25 rounded-none px-2.5 py-1.5 transition-all cursor-pointer self-center"
              >
                <ArrowLeft className="w-3 h-3 stroke-[2.5]" />
                <span>Menú Principal</span>
              </button>

              {state.activeView === 'venta' && (
                <button
                  type="button"
                  onClick={() => state.setShowCartSidebar(!state.showCartSidebar)}
                  className="flex items-center gap-1.5 bg-[#1ebd94]/10 hover:bg-[#1ebd94]/20 text-[#1ebd94] border border-[#1ebd94]/30 font-black text-[10px] uppercase tracking-wider px-2.5 py-1.5 transition-all cursor-pointer"
                >
                  {state.showCartSidebar ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{state.showCartSidebar ? 'Ocultar Caja' : 'Ver Caja'}</span>
                  {state.cart.length > 0 && (
                    <span className="bg-[#1ebd94] text-white font-black px-1.5 py-0.5 rounded-full text-[8px] animate-pulse">
                      {state.cart.reduce((sum, item) => sum + item.quantityPiece + item.quantityBox, 0)}
                    </span>
                  )}
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 font-sans font-extrabold text-[9px] uppercase text-brand-gris tracking-wider">
              <span>Módulo:</span>
              <span className="bg-brand-vino text-brand-dorado rounded px-2 py-1 font-black text-[9px]">
                {state.activeView === 'venta' && 'Caja / Punto de Venta'}
                {state.activeView === 'reportes' && 'Reportes & Analíticas'}
                {state.activeView === 'inventario' && 'Inventario de Licores'}
                {state.activeView === 'clientes' && 'Cartera de Clientes'}
                {state.activeView === 'configuracion' && 'Ajustes del Sistema'}
                {state.activeView === 'pendientes' && `Pedidos en Espera (${state.pendingTickets.length})`}
              </span>
            </div>
          </div>
        )}

        {/* 1. DASHBOARD VIEW */}
        {state.activeView === 'dashboard' && (
          <DashboardView 
            setActiveView={state.setActiveView}
            strictMode={state.strictMode}
            cart={state.cart}
            pendingTicketsCount={state.pendingTickets.length}
            products={state.products}
            showError={state.showError}
            hasActiveCashSession={state.activeCashSession !== null}
          />
        )}

        {/* 2. PUNTO DE VENTA WORKSPACE */}
        {state.activeView === 'venta' && (
          <VentaView 
            products={state.products}
            promotions={state.promotions}
            cart={state.cart}
            showCartSidebar={state.showCartSidebar}
            setShowCartSidebar={state.setShowCartSidebar}
            handleSelectProductForDetail={state.handleSelectProductForDetail}
            handleAddToCart={state.handleAddToCart}
            handleUpdateQuantity={state.handleUpdateQuantity}
            handleRemoveItem={state.handleRemoveItem}
            handleClearCart={state.handleClearCart}
            handleCheckout={state.handleCheckout}
            handleParkSale={state.handleParkSale}
            searchQuery={state.searchQuery}
            setSearchQuery={state.setSearchQuery}
            barcodeInput={state.barcodeInput}
            setBarcodeInput={state.setBarcodeInput}
            selectedCategory={state.selectedCategory}
            setSelectedCategory={state.setSelectedCategory}
            handleBarcodeSubmit={state.handleBarcodeSubmit}
            filteredProducts={state.filteredProducts}
          />
        )}

        {/* 3. REPORTES & HISTORIAL VIEW */}
        {state.activeView === 'reportes' && (
          <ReportesView 
            sales={state.sales}
            setSales={state.setSales}
            products={state.products}
            strictMode={state.strictMode}
            setActiveView={state.setActiveView}
            showError={state.showError}
            hoveredSaleIndex={state.hoveredSaleIndex}
            setHoveredSaleIndex={state.setHoveredSaleIndex}
          />
        )}

        {/* 4. INVENTARIO VIEW */}
        {state.activeView === 'inventario' && (
          <InventarioView 
            products={state.products}
            setProducts={state.setProducts}
            promotions={state.promotions}
            setPromotions={state.setPromotions}
            strictMode={state.strictMode}
            showError={state.showError}
            inventoryFilter={state.inventoryFilter}
            setInventoryFilter={state.setInventoryFilter}
            inventoryCategoryFilter={state.inventoryCategoryFilter}
            setInventoryCategoryFilter={state.setInventoryCategoryFilter}
            searchQuery={state.searchQuery}
            setSearchQuery={state.setSearchQuery}
            showRegisterForm={state.showRegisterForm}
            setShowRegisterForm={state.setShowRegisterForm}
            showPromoRegisterForm={state.showPromoRegisterForm}
            setShowPromoRegisterForm={state.setShowPromoRegisterForm}
            handleTogglePromo={state.handleTogglePromo}
            inventorySubView={state.inventorySubView}
            setInventorySubView={state.setInventorySubView}
          />
        )}

        {/* 5. CLIENTES & CRÉDITOS VIEW */}
        {state.activeView === 'clientes' && (
          <ClientesView 
            clients={state.clients}
            handleAddClient={state.handleAddClient}
            handlePayClientDebt={state.handlePayClientDebt}
            handleDeleteClient={state.handleDeleteClient}
            searchQuery={state.searchQuery}
            setSearchQuery={state.setSearchQuery}
            showClientRegisterForm={state.showClientRegisterForm}
            setShowClientRegisterForm={state.setShowClientRegisterForm}
            showError={state.showError}
          />
        )}

        {/* 6. PEDIDOS EN ESPERA (PENDIENTES) VIEW */}
        {state.activeView === 'pendientes' && (
          <PendientesView 
            pendingTickets={state.pendingTickets}
            handleDeletePendingTicket={state.handleDeletePendingTicket}
            setCart={state.setCart}
            setActiveView={state.setActiveView}
            showError={state.showError}
          />
        )}

        {/* 7. CONFIGURACIÓN VIEW */}
        {state.activeView === 'configuracion' && (
          <ConfiguracionView 
            strictMode={state.strictMode}
            setStrictMode={state.setStrictMode}
            products={state.products}
            promotions={state.promotions}
            handleAddProduct={state.handleAddProduct}
            handleAddPromotion={state.handleAddPromotion}
            handleTogglePromo={state.handleTogglePromo}
            handleResetDatabase={state.handleResetDatabase}
            ticketBusinessName={state.ticketBusinessName}
            setTicketBusinessName={state.setTicketBusinessName}
            ticketExpeditedIn={state.ticketExpeditedIn}
            setTicketExpeditedIn={state.setTicketExpeditedIn}
            ticketRFC={state.ticketRFC}
            setTicketRFC={state.setTicketRFC}
            ticketAddress={state.ticketAddress}
            setTicketAddress={state.setTicketAddress}
            ticketPhone={state.ticketPhone}
            setTicketPhone={state.setTicketPhone}
            ticketAttendant={state.ticketAttendant}
            setTicketAttendant={state.setTicketAttendant}
            ticketFooterMessage={state.ticketFooterMessage}
            setTicketFooterMessage={state.setTicketFooterMessage}
            ticketLogo={state.ticketLogo}
            setTicketLogo={state.setTicketLogo}
            ticketPaperSize={state.ticketPaperSize}
            setTicketPaperSize={state.setTicketPaperSize}
            printerConnectionType={state.printerConnectionType}
            setPrinterConnectionType={state.setPrinterConnectionType}
            printerIpAddress={state.printerIpAddress}
            setPrinterIpAddress={state.setPrinterIpAddress}
            printerPort={state.printerPort}
            setPrinterPort={state.setPrinterPort}
          />
        )}

      </main>

      {/* SUCCESS TICKET RECEIPT MODAL */}
      {state.receiptSuccess && (
        <ReceiptModal 
          receiptSuccess={state.receiptSuccess}
          setReceiptSuccess={state.setReceiptSuccess}
          ticketBusinessName={state.ticketBusinessName}
          ticketExpeditedIn={state.ticketExpeditedIn}
          ticketRFC={state.ticketRFC}
          ticketAddress={state.ticketAddress}
          ticketPhone={state.ticketPhone}
          ticketAttendant={state.ticketAttendant}
          ticketFooterMessage={state.ticketFooterMessage}
          ticketLogo={state.ticketLogo}
          ticketPaperSize={state.ticketPaperSize}
          printerConnectionType={state.printerConnectionType}
          printerIpAddress={state.printerIpAddress}
          printerPort={state.printerPort}
        />
      )}

      {/* PRODUCT DETAIL MODAL */}
      {state.selectedDetailProduct && (
        <ProductDetailModal 
          selectedDetailProduct={state.selectedDetailProduct}
          setSelectedDetailProduct={state.setSelectedDetailProduct}
          selectedDetailMode={state.selectedDetailMode}
          selectedDetailQty={state.selectedDetailQty}
          promotions={state.promotions}
          handleAddToCartFromModal={state.handleAddToCartFromModal}
          getQtyInCartPieces={state.getQtyInCartPieces}
          getModalCalculation={state.getModalCalculation}
          handleModalIncrement={state.handleModalIncrement}
          handleModalDecrement={state.handleModalDecrement}
          handleModalModeChange={state.handleModalModeChange}
        />
      )}

      {/* CASH SESSIONS APERTURA/CIERRE MODALS */}
      <CashOpenModal
        open={state.showCashOpenModal}
        cashierName={state.currentUser || ''}
        onOpenCash={state.handleOpenCashSession}
        onClose={() => state.setActiveView('dashboard')}
        showCloseButton={!state.strictMode}
      />

      {state.activeCashSession && (
        <CashCloseModal
          open={state.showCashCloseModal}
          cashSessionId={state.activeCashSession.id}
          openingCash={state.activeCashSession.opening_cash}
          onClose={() => state.setShowCashCloseModal(false)}
          onConfirmClose={state.handleCloseCashSession}
        />
      )}
    </div>
  );
}
