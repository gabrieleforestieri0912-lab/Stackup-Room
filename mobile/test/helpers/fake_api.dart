import 'package:stackup_room_mobile/services/api_client.dart';

/// Client API finto: risponde con dati preparati per percorso, e registra
/// le chiamate per controllare cosa l'app manda al server.
class FakeApi extends ApiClient {
  FakeApi(this.routes);

  /// Prefisso del percorso -> risposta JSON (o eccezione da lanciare).
  final Map<String, Object> routes;
  final calls = <(String method, String path, Object? body)>[];

  Future<Map<String, dynamic>> _answer(String method, String path, Object? body) async {
    calls.add((method, path, body));
    for (final e in routes.entries) {
      if (path.startsWith(e.key)) {
        final v = e.value;
        if (v is ApiException) throw v;
        return Map<String, dynamic>.from(v as Map);
      }
    }
    return <String, dynamic>{};
  }

  @override
  Future<Map<String, dynamic>> get(String path) => _answer('GET', path, null);
  @override
  Future<Map<String, dynamic>> post(String path, [Object? body]) => _answer('POST', path, body);
  @override
  Future<Map<String, dynamic>> patch(String path, [Object? body]) => _answer('PATCH', path, body);
  @override
  Future<Map<String, dynamic>> put(String path, [Object? body]) => _answer('PUT', path, body);
  @override
  Future<Map<String, dynamic>> delete(String path) => _answer('DELETE', path, null);
}
