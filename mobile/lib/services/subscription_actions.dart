import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../models/models.dart';
import '../state/room_state.dart';
import '../theme.dart';
import 'api_client.dart';

/// Pagamento dell'abbonamento: come sul sito, il server crea la sessione
/// Stripe e l'app la apre nel browser. Al ritorno nell'app lo stato si
/// ricontrolla da solo (vedi ShellScreen).
Future<void> startCheckout(BuildContext context, String? plan) async {
  context.read<RoomState>().checkoutPending = true;
  await _openFromServer(
    context,
    '/api/room/subscription/checkout',
    plan == null ? <String, dynamic>{} : {'plan': plan},
  );
}

/// Portale Stripe: metodo di pagamento, fatture, disdetta.
Future<void> openBillingPortal(BuildContext context) =>
    _openFromServer(context, '/api/room/subscription/portal', null);

Future<void> _openFromServer(BuildContext context, String path, Object? body) async {
  final api = context.read<ApiClient>();
  final state = context.read<RoomState>();
  final messenger = ScaffoldMessenger.of(context);
  try {
    final j = await api.post(path, body);
    final url = Uri.tryParse(j['url']?.toString() ?? '');
    if (url == null || !url.isScheme('https')) throw ApiException('Pagamento non disponibile. Riprova.');
    final ok = await launchUrl(url, mode: LaunchMode.externalApplication);
    if (!ok) throw ApiException('Non riesco ad aprire il browser.');
  } on ApiException catch (e) {
    // 409: risulta già abbonato, si riallinea lo stato.
    if (e.status == 409) await state.refreshSubscription();
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(e.message)));
  }
}

/// Cosa include ogni piano a pagamento, come le schede prezzi del sito.
const paidFeatures = [
  'Videochiamata 1 a 1 ogni settimana',
  'Videochiamata di gruppo riservata agli iscritti',
  'Supporto 1 a 1 per costruire la tua startup',
  'Tutti i corsi e i percorsi',
  'Community della Room: chat, stanze, rete ed eventi',
  'Classifiche di ricavi, streak e contributi',
];

/// Pannello con i piani: si sceglie e si va al checkout.
Future<void> showPlansSheet(BuildContext context) {
  return showModalBottomSheet<void>(
    context: context,
    backgroundColor: RoomTheme.card,
    isScrollControlled: true,
    showDragHandle: true,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
    builder: (_) => const PlansSheet(),
  );
}

class PlansSheet extends StatefulWidget {
  const PlansSheet({super.key});

  @override
  State<PlansSheet> createState() => _PlansSheetState();
}

class _PlansSheetState extends State<PlansSheet> {
  String? _plan;
  bool _busy = false;

  @override
  Widget build(BuildContext context) {
    final sub = context.watch<RoomState>().subscription ?? const RoomSubscription();
    final plans = sub.plans;
    _plan ??= plans.isEmpty ? null : plans.first;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Entra nella Room', style: TextStyle(color: RoomTheme.text, fontSize: 18, fontWeight: FontWeight.w600)),
            const SizedBox(height: 4),
            const SizedBox(height: 8),
            // Stessa offerta di src/data/subscriptionOffer.ts (PAID_FEATURES).
            for (final f in paidFeatures)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Padding(
                      padding: EdgeInsets.only(top: 2),
                      child: Icon(Icons.check, size: 16, color: RoomTheme.room),
                    ),
                    const SizedBox(width: 8),
                    Expanded(child: Text(f, style: const TextStyle(color: RoomTheme.textDim, fontSize: 13, height: 1.4))),
                  ],
                ),
              ),
            const SizedBox(height: 12),
            if (!sub.available)
              const Text(
                'Gli abbonamenti apriranno a breve.',
                style: TextStyle(color: RoomTheme.textFaint, fontSize: 14),
              )
            else ...[
              for (final id in plans)
                _PlanTile(
                  id: id,
                  plan: roomPlans[id]!,
                  selected: _plan == id,
                  onTap: () => setState(() => _plan = id),
                ),
              const SizedBox(height: 8),
              const Text(
                'Il pagamento si apre nel browser con Stripe. Torna nell’app e l’accesso si attiva da solo.',
                style: TextStyle(color: RoomTheme.textFaint, fontSize: 12, height: 1.4),
              ),
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  onPressed: _busy || _plan == null
                      ? null
                      : () async {
                          setState(() => _busy = true);
                          await startCheckout(context, _plan);
                          if (context.mounted) Navigator.of(context).pop();
                        },
                  child: Text(_busy ? 'Apro il pagamento...' : 'Continua con ${roomPlans[_plan]?.label ?? 'il piano'}'),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _PlanTile extends StatelessWidget {
  const _PlanTile({required this.id, required this.plan, required this.selected, required this.onTap});
  final String id;
  final RoomPlan plan;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Semantics(
        selected: selected,
        button: true,
        label: 'Piano ${plan.label}, ${plan.price} ${plan.period}',
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: onTap,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            decoration: BoxDecoration(
              color: selected ? RoomTheme.room.withValues(alpha: 0.08) : RoomTheme.surface,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: selected ? RoomTheme.room : RoomTheme.border),
            ),
            child: ExcludeSemantics(
              child: Row(
                children: [
                  Icon(selected ? Icons.radio_button_checked : Icons.radio_button_unchecked,
                      size: 18, color: selected ? RoomTheme.room : RoomTheme.textGhost),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(plan.label, style: const TextStyle(color: RoomTheme.text, fontSize: 15, fontWeight: FontWeight.w500)),
                  ),
                  Text(plan.price,
                      style: const TextStyle(
                          color: RoomTheme.text, fontSize: 15, fontWeight: FontWeight.w600, fontFeatures: [FontFeature.tabularFigures()])),
                  const SizedBox(width: 6),
                  Text(plan.period, style: const TextStyle(color: RoomTheme.textFaint, fontSize: 12)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
