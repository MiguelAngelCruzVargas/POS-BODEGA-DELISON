import React, { useState } from 'react';
import { UserPlus, X, Search, Users, Trash2 } from 'lucide-react';
import { Client } from '../types';
import ConfirmDialog from './ConfirmDialog';

interface ClientesViewProps {
  clients: Client[];
  handleAddClient: (name: string, phone: string, email?: string, creditLimit?: number) => void;
  handlePayClientDebt: (id: string, amount: number) => void;
  handleDeleteClient: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showClientRegisterForm: boolean;
  setShowClientRegisterForm: (show: boolean) => void;
  showError: (msg: string) => void;
}

export default function ClientesView({
  clients,
  handleAddClient,
  handlePayClientDebt,
  handleDeleteClient,
  searchQuery,
  setSearchQuery,
  showClientRegisterForm,
  setShowClientRegisterForm,
  showError
}: ClientesViewProps) {
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; clientId: string | null; clientName: string }>({
    open: false, clientId: null, clientName: ''
  });

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        
        {/* Add Client Form */}
        {showClientRegisterForm && (
          <div className="lg:col-span-4 animate-in slide-in-from-left-5 duration-200">
            <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
              <div className="flex items-center justify-between gap-1.5 mb-1 border-b border-brand-crema pb-1.5">
                <div className="flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-brand-vino" />
                  <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                    Registrar Nuevo Cliente
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowClientRegisterForm(false)}
                  className="text-brand-gris hover:text-brand-vino transition-colors cursor-pointer"
                  title="Ocultar Formulario"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const name = formData.get('cliName') as string;
                  const phone = formData.get('cliPhone') as string;
                  const email = formData.get('cliEmail') as string;
                  const limit = parseFloat(formData.get('cliLimit') as string) || 0;

                  if (!name.trim()) {
                    showError("El nombre del cliente es requerido.");
                    return;
                  }

                  handleAddClient(name.trim(), phone.trim(), email.trim() || undefined, limit);
                  e.currentTarget.reset();
                  setShowClientRegisterForm(false);
                }}
                className="space-y-2 text-[11px]"
              >
                <div>
                  <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Nombre Completo</label>
                  <input
                    required
                    name="cliName"
                    type="text"
                    placeholder="Nombre del Cliente"
                    className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Teléfono Móvil</label>
                  <input
                    name="cliPhone"
                    type="tel"
                    placeholder="Ej. 2221234567"
                    className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Correo Electrónico (Opcional)</label>
                  <input
                    name="cliEmail"
                    type="email"
                    placeholder="cliente@delicia.com"
                    className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black uppercase text-brand-vino mb-0.5">Límite de Crédito ($)</label>
                  <input
                    name="cliLimit"
                    type="number"
                    placeholder="Ej. 5000"
                    defaultValue="3000"
                    className="w-full px-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none focus:ring-1 focus:ring-brand-vino outline-none font-bold font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 px-2 bg-brand-vino hover:bg-brand-vino-vivo text-brand-dorado rounded-none font-black uppercase tracking-wider text-[9px] transition-all cursor-pointer shadow border-b-2 border-brand-vino/50"
                >
                  Registrar Cliente
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Clients Search & Cards: 8 cols */}
        <div className={`${showClientRegisterForm ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2 transition-all duration-300`}>
          <div className="bg-white p-2.5 rounded-none border border-brand-dorado/20 shadow-xs space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Users className="w-4 h-4 text-brand-vino" />
                <h3 className="font-display font-extrabold text-[11px] uppercase text-brand-oscuro tracking-wide">
                  Lista de Clientes Frecuentes
                </h3>
                {!showClientRegisterForm && (
                  <button
                    type="button"
                    onClick={() => setShowClientRegisterForm(true)}
                    className="ml-2 px-2 py-0.5 bg-brand-vino hover:bg-brand-vino-vivo text-brand-crema hover:text-white border border-brand-vino font-black text-[9px] uppercase tracking-wider rounded-none flex items-center gap-1 transition-all cursor-pointer animate-fade-in"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>Registrar Cliente</span>
                  </button>
                )}
              </div>
              {/* Search client */}
              <div className="relative max-w-xs w-full">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-brand-gris" />
                <input
                  type="text"
                  placeholder="Buscar por nombre o teléfono..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-7 pr-2 py-1 bg-brand-crema/40 border border-brand-dorado/20 rounded-none text-[11px] focus:ring-1 focus:ring-brand-vino outline-none font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {clients
                .filter(cli => cli.name.toLowerCase().includes(searchQuery.toLowerCase()) || cli.phone.includes(searchQuery))
                .map(cli => (
                  <div key={cli.id} className="bg-brand-crema/25 border border-brand-dorado/15 rounded-none p-2.5 flex flex-col justify-between space-y-1.5 hover:border-brand-dorado/35 transition-colors">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-extrabold text-brand-oscuro text-xs">{cli.name}</h4>
                        <span className="bg-purple-100 text-purple-700 text-[8px] font-black px-1.5 py-0.5 rounded-none uppercase font-sans">
                          {cli.loyaltyPoints} Pts
                        </span>
                      </div>
                      <p className="text-[9px] text-brand-gris mt-0.5">Tel: {cli.phone} {cli.email && `| ${cli.email}`}</p>
                    </div>

                    <div className="bg-white p-2 rounded-none border border-brand-crema space-y-0.5 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-brand-gris">Saldo Deudor:</span>
                        <span className={`font-mono font-bold ${cli.currentBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          ${cli.currentBalance.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-brand-gris">Límite Crédito:</span>
                        <span className="font-mono text-brand-oscuro font-bold">${cli.creditLimit.toFixed(0)}</span>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const payAmt = window.prompt(`Registrar abono para ${cli.name}. Saldo deudor: $${cli.currentBalance}. ¿Cuánto desea abonar?`);
                          if (payAmt) {
                            const amt = parseFloat(payAmt);
                            if (isNaN(amt) || amt <= 0) {
                              alert("Monto inválido");
                              return;
                            }
                            handlePayClientDebt(cli.id, amt);
                          }
                        }}
                        className="flex-grow py-1 bg-brand-vino/10 hover:bg-brand-vino/20 text-brand-vino rounded-none font-bold text-[9px] uppercase cursor-pointer text-center"
                      >
                        Abonar Crédito
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ open: true, clientId: cli.id, clientName: cli.name })}
                        className="px-1.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-none text-[9px] font-bold cursor-pointer flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

      </div>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Cliente"
        message={`¿Seguro que deseas eliminar el registro de ${confirmDelete.clientName}? Esta acción no se puede deshacer.`}
        variant="danger"
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (confirmDelete.clientId) handleDeleteClient(confirmDelete.clientId);
        }}
        onCancel={() => setConfirmDelete({ open: false, clientId: null, clientName: '' })}
      />
    </div>
  );
}
