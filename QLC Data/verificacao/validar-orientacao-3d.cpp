/* Testa as mesmas matrizes Qt usadas pelo QLC+5.2.2, sem executar DMX.
 * Executável: validar-orientacao-3d PROJETO.qxw simulacao/moves-3d.json
 * Requer Qt6 Core/Gui/3DCore. Não comprova geometria física da igreja. */
#include <QCoreApplication>
#include <QFile>
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QXmlStreamReader>
#include <QMatrix4x4>
#include <Qt3DCore/QTransform>
#include <cmath>
#include <cstdio>
int main(int argc,char **argv){
 QCoreApplication app(argc,argv);
 if(argc!=3)return 2;
 QFile project(argv[1]),settings(argv[2]);
 if(!project.open(QIODevice::ReadOnly)||!settings.open(QIODevice::ReadOnly))return 2;
 const auto cfg=QJsonDocument::fromJson(settings.readAll()).object();
 const auto reference=cfg["referenceDMX"].toObject();
 const double panMax=cfg["visualPanMax"].toDouble(),tiltMax=cfg["visualTiltMax"].toDouble();
 const int pan=reference["pan"].toInt()*256+reference["panFine"].toInt();
 const int tilt=reference["tilt"].toInt()*256+reference["tiltFine"].toInt();
 QXmlStreamReader xml(&project);QSet<int> tested;bool monitor=false;
 while(!xml.atEnd()){
  xml.readNext();if(xml.isStartElement()&&xml.name()==u"Monitor")monitor=true;
  if(xml.isEndElement()&&xml.name()==u"Monitor")monitor=false;
  if(!monitor||!xml.isStartElement()||xml.name()!=u"FxItem")continue;
  const auto a=xml.attributes();const int id=a.value("ID").toInt();
  if(id!=10&&id!=11&&id!=22&&id!=23)continue;
  if(tested.contains(id)||a.hasAttribute("Rotation")||a.hasAttribute("InvertedPan")||a.hasAttribute("InvertedTilt"))return 1;
  tested.insert(id);
  QMatrix4x4 mounting;mounting.rotate(Qt3DCore::QTransform::fromAxesAndAngles(
   QVector3D(1,0,0),-a.value("XRot").toDouble(),QVector3D(0,1,0),-a.value("YRot").toDouble(),QVector3D(0,0,1),-a.value("ZRot").toDouble()));
  const auto beam=[&](int p,int t){auto m=mounting;m.rotate(panMax*p/65535,QVector3D(0,1,0));m.rotate(tiltMax/2-tiltMax*t/65535,QVector3D(1,0,0));return m.mapVector(QVector3D(0,-1,0)).normalized();};
  const auto down=beam(pan,tilt),left=beam(210*256,72*256),right=beam(130*256,72*256);
  // A vertical sozinha não detecta uma montagem virada 180 graus.
  const auto front=beam(pan,72*256);
  if(front.z()<=0 || front.y()>=0 || std::abs(front.x())>1e-5 || left.z()<=0 || right.z()<=0)return 1;
  printf("Pan170/Tilt72 Z=%.6f (lado dos COBs e estrobos) ",front.z());
  if((down-QVector3D(0,-1,0)).length()>1e-5||left.x()*right.x()>=0||std::abs(left.y()-right.y())>1e-5||std::abs(left.z()-right.z())>1e-5)return 1;
  printf("MOVE ID%d: zero=(%.8f,%.8f,%.8f); Pan210/130 espelhado somente no eixo horizontal\n",id,down.x(),down.y(),down.z());
 }
 if(xml.hasError()||tested.size()!=4)return 1;
 puts("PASS: matrizes Qt3D; sem saída física. Alcance angular padrão do simulador, sem calibração espacial real.");return 0;
}
