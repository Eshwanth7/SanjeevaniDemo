import 'diagnostic_test.dart';

class DiagnosticCenter {
  final String name;
  final String address;
  final double distance;
  final List<DiagnosticTest> tests;

  DiagnosticCenter({
    required this.name,
    required this.address,
    required this.distance,
    required this.tests,
  });
}
