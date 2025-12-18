class ApiService {
  static Future<bool> sendBloodRequest({
    required String name,
    required String bloodType,
    required int units,
    required String contact,
    required String purpose,
  }) async {
    await Future.delayed(const Duration(seconds: 1));
    return true; // simulate success
  }
}